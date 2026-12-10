/**
 * Pattern Data Seeder for Design Patterns MCP Server
 * Loads pattern data from JSON files and seeds the database
 */
import { DatabaseManager } from './database-manager.js';
import { Pattern } from '../models/pattern.js';
import { logger } from './logger.js';
import { isObject } from '../utils/type-guards.js';
import { validatePattern } from '../utils/pattern-schema-validation.js';
import fs from 'fs';
import path from 'path';
import { resolvePatternsPath } from '../core/path-resolver.js';
import { RELATIONSHIP_TYPES } from '../models/relationship.js';

interface SeederConfig {
  patternsPath: string;
  batchSize: number;
  skipExisting: boolean;
}

interface RawRelationship {
  targetPatternId?: string;
  target_pattern_id?: string;
  patternId?: string;
  name?: string;
  type?: string;
  strength?: number;
  description?: string;
}

interface RawImplementation {
  language?: string;
  approach?: string;
  code?: string;
  explanation?: string;
  dependencies?: string[];
}

interface PatternFileData {
  patterns?: unknown[];
  id?: string;
  [key: string]: unknown;
}

export class PatternSeeder {
  private db: DatabaseManager;
  private config: SeederConfig;

  constructor(db: DatabaseManager, config: SeederConfig) {
    this.db = db;
    this.config = config;
  }

  /**
   * Seed all pattern data.
   * Never rejects: failures are reported through `success`/`failedFiles`.
   */
  seedAll(): Promise<SeederResult> {
    return Promise.resolve(this.seedAllSync());
  }

  private seedAllSync(): SeederResult {
    const results: SeederResult[] = [];
    let totalPatterns = 0;
    let totalImplementations = 0;
    let totalRelationships = 0;

    try {
      // Get all pattern JSON files
      const patternFiles = this.getPatternFiles();

      // First pass: Load all patterns and collect relationships
      const allPatterns: Pattern[] = [];
      const allRelationships: Array<{
        sourceId: string;
        relationship: string | RawRelationship;
        filename: string;
      }> = [];

      const failedFiles: string[] = [];

      for (const file of patternFiles) {
        // Isolate per-file failures: one malformed file must not abort the catalog.
        let loadedData: unknown;
        try {
          loadedData = this.loadPatternFile(file);
        } catch {
          failedFiles.push(path.basename(file));
          continue;
        }

        if (!this.isPatternFileData(loadedData)) {
          logger.warn('pattern-seeder', `Skipping invalid pattern file: ${file}`);
          continue;
        }

        const data = loadedData;
        const patternsList = this.extractPatternsList(data);

        for (const pattern of patternsList) {
          if (!this.isValidPattern(pattern)) {
            logger.warn('pattern-seeder', `Skipping invalid pattern in file ${file}`, {
              patternData: String(pattern),
            });
            continue;
          }

          const schemaResult = validatePattern(pattern);
          if (!schemaResult.valid) {
            logger.warn('pattern-seeder', `Schema validation warnings in file ${file}`, {
              errors: schemaResult.errors.map(e => `${e.field}: ${e.message}`),
              warnings: schemaResult.warnings.map(w => `${w.field}: ${w.message}`),
            });
          }

          const typedPattern = pattern;
          allPatterns.push(typedPattern);

          // Collect relationships for later insertion
          const relatedPatterns = typedPattern.relatedPatterns ?? typedPattern.related_patterns;
          const relationships = typedPattern.relationships;

          // Process legacy relatedPatterns format
          if (relatedPatterns) {
            for (const rel of relatedPatterns) {
              // Handle potential Pattern object in relatedPatterns (if it was fully resolved in JSON) or string ID
              const relValue = typeof rel === 'string' ? rel : rel.id || rel.name;
              if (relValue) {
                allRelationships.push({
                  sourceId: typedPattern.id,
                  relationship: relValue,
                  filename: file,
                });
              }
            }
          }

          // Process new relationships format
          if (relationships) {
            for (const rel of relationships) {
              allRelationships.push({
                sourceId: typedPattern.id,
                relationship: rel,
                filename: file,
              });
            }
          }
        }
      }

      // Second pass: Insert all patterns
      const insertedPatterns: Pattern[] = [];
      this.db.transaction(() => {
        for (const pattern of allPatterns) {
          const patternInserted = this.insertPattern(pattern);
          if (patternInserted) {
            totalPatterns++;
            insertedPatterns.push(pattern);
          }
        }
      });

      // Third pass: Insert implementations only for patterns written in this
      // run. Skipped (already existing) patterns keep their implementations,
      // so repeated seeding never duplicates them.
      this.db.transaction(() => {
        for (const pattern of insertedPatterns) {
          if (pattern.implementations) {
            for (const impl of pattern.implementations) {
              const implInserted = this.insertImplementation(pattern.id, impl);
              if (implInserted) {
                totalImplementations++;
              }
            }
          }
        }
      });

      // Fourth pass: Insert all relationships (after all patterns exist)
      this.db.transaction(() => {
        for (const { sourceId, relationship } of allRelationships) {
          // Handle both string and object formats for relationships
          if (typeof relationship === 'string') {
            // String format: relationship is the target pattern name
            const relInserted = this.insertRelationship(sourceId, relationship);
            if (relInserted) {
              totalRelationships++;
            }
          } else if (relationship && typeof relationship === 'object') {
            // Object format: pass the relationship object
            const relInserted = this.insertRelationship(sourceId, relationship);
            if (relInserted) {
              totalRelationships++;
            }
          }
        }
      });

      return {
        success: true,
        message:
          `Successfully seeded ${totalPatterns} patterns, ${totalImplementations} implementations, and ${totalRelationships} relationships` +
          (failedFiles.length > 0 ? ` (skipped ${failedFiles.length} unreadable files: ${failedFiles.join(', ')})` : ''),
        totalPatterns,
        totalImplementations,
        totalRelationships,
        fileResults: results,
        failedFiles,
      };
    } catch (error) {
      return {
        success: false,
        message: `Seeding failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: error instanceof Error ? error : new Error('Unknown error'),
      };
    }
  }

  /**
   * Type guard for PatternFileData
   */
  private isPatternFileData(data: unknown): data is PatternFileData {
    // Accept ALL three layouts used by the catalog over time:
    //   1. Array form (canonical per integrity-check): [{ ...pattern }, ...]
    //   2. Container form: { "patterns": [ ... ] }
    //   3. Flat single-object form: { id, name, ... }
    if (Array.isArray(data)) return true;
    if (!isObject(data)) return false;

    // Check if it has patterns array OR an id (single pattern)
    if ('patterns' in data && Array.isArray(data.patterns)) {
      return true;
    }

    if ('id' in data && typeof data.id === 'string') {
      return true;
    }

    return false;
  }

  /**
   * Type guard for Pattern
   */
  private isValidPattern(data: unknown): data is Pattern {
    if (!isObject(data)) return false;

    // Check required fields based on Pattern interface
    const requiredFields = ['id', 'name', 'category', 'description'];
    const candidate = data;
    for (const field of requiredFields) {
      if (!(field in candidate) || typeof candidate[field] !== 'string') {
        return false;
      }
    }

    return true;
  }

  /**
   * Normalize any accepted file layout into a flat list of pattern objects.
   * Supports array form, container form ({patterns: [...]}) and flat single
   * object form ({id, name, ...}) — makes seeding ROBUST regardless of the
   * shape stored on disk.
   */
  private extractPatternsList(data: PatternFileData): unknown[] {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.patterns)) return data.patterns;
    if (typeof data.id === 'string') return [data];
    return [];
  }

  /**
   * Seed patterns from a specific file
   */
  async seedFromFile(filePath: string): Promise<SeederResult> {
    try {
      const loadedData = await this.loadPatternFile(filePath);

      if (!this.isPatternFileData(loadedData)) {
        throw new Error('Invalid pattern file structure');
      }

      const data = loadedData;
      const patternsList = this.extractPatternsList(data);

      // Filter valid patterns
      const patterns: Pattern[] = [];
      for (const p of patternsList) {
        if (this.isValidPattern(p)) {
          patterns.push(p);
        } else {
          logger.warn('pattern-seeder', `Skipping invalid pattern in file ${filePath}`, {
            patternData: String(p),
          });
        }
      }

      let patternsInserted = 0;
      let implementationsInserted = 0;
      let relationshipsInserted = 0;

      // Process patterns in batches
      for (let i = 0; i < patterns.length; i += this.config.batchSize) {
        const batch = patterns.slice(i, i + this.config.batchSize);
        const batchResult = this.seedBatch(batch);

        patternsInserted += batchResult.patternsInserted;
        implementationsInserted += batchResult.implementationsInserted;
        relationshipsInserted += batchResult.relationshipsInserted;
      }

      const filename = path.basename(filePath);
      return {
        success: true,
        message: `Seeded ${patternsInserted} patterns from ${filename}`,
        patternsInserted,
        implementationsInserted,
        relationshipsInserted,
        filename,
      };
    } catch (error) {
      const filename = path.basename(filePath);
      return {
        success: false,
        message: `Failed to seed from ${filename}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error: error instanceof Error ? error : new Error('Unknown error'),
        filename,
      };
    }
  }

  /**
   * Seed a batch of patterns
   */
  private seedBatch(patterns: Pattern[]): BatchResult {
    let patternsInserted = 0;
    let implementationsInserted = 0;
    let relationshipsInserted = 0;

    // Collect all relationships for deferred insertion
    const allRelationships: Array<{ sourceId: string; relationship: string | RawRelationship }> =
      [];
    const insertedIds = new Set<string>();

    // First pass: Insert all patterns and collect relationships
    this.db.transaction(() => {
      for (const pattern of patterns) {
        const patternInserted = this.insertPattern(pattern);
        if (patternInserted) {
          patternsInserted++;
          insertedIds.add(pattern.id);

          // Collect relationships for later insertion
          const relatedPatterns = pattern.relatedPatterns ?? pattern.related_patterns;
          if (relatedPatterns) {
            for (const rel of relatedPatterns) {
              allRelationships.push({ sourceId: pattern.id, relationship: rel });
            }
          }
        }
      }
    });

    // Second pass: Insert implementations (only for patterns written now)
    this.db.transaction(() => {
      for (const pattern of patterns.filter(p => insertedIds.has(p.id))) {
        // Insert implementations
        if (pattern.implementations) {
          for (const impl of pattern.implementations) {
            const implInserted = this.insertImplementation(pattern.id, impl);
            if (implInserted) {
              implementationsInserted++;
            }
          }
        }
      }
    });

    // Third pass: Insert relationships (after all patterns exist)
    this.db.transaction(() => {
      for (const { sourceId, relationship } of allRelationships) {
        // Handle both string and object formats for relationships
        if (typeof relationship === 'string') {
          // String format: relationship is the target pattern name
          const relInserted = this.insertRelationship(sourceId, relationship);
          if (relInserted) {
            relationshipsInserted++;
          }
        } else if (relationship && typeof relationship === 'object') {
          // Object format: extract target pattern name
          const targetPatternName =
            relationship.patternId ?? relationship.targetPatternId ?? relationship.name;
          if (targetPatternName) {
            const relInserted = this.insertRelationship(sourceId, targetPatternName);
            if (relInserted) {
              relationshipsInserted++;
            }
          }
        }
      }
    });

    return {
      patternsInserted,
      implementationsInserted,
      relationshipsInserted,
    };
  }

  /**
   * Insert a pattern into the database
   */
  private insertPattern(pattern: Pattern): boolean {
    try {
      if (this.config.skipExisting) {
        const existing = this.db.queryOne<{ id: string }>('SELECT id FROM patterns WHERE id = ?', [
          pattern.id,
        ]);
        if (existing) {
          return false; // Skip existing
        }
      }

      const sql = `
        INSERT OR REPLACE INTO patterns (
          id, name, category, description, when_to_use, benefits,
          drawbacks, use_cases, complexity, tags, examples, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        pattern.id,
        pattern.name,
        pattern.category,
        pattern.description,
        JSON.stringify(pattern.when_to_use || []),
        JSON.stringify(pattern.benefits || []),
        JSON.stringify(pattern.drawbacks || []),
        JSON.stringify(pattern.use_cases || []),
        pattern.complexity,
        JSON.stringify(pattern.tags || []),
        pattern.examples ? JSON.stringify(pattern.examples) : null,
        (pattern.createdAt ? new Date(pattern.createdAt) : new Date()).toISOString(),
        (pattern.updatedAt ? new Date(pattern.updatedAt) : new Date()).toISOString(),
      ];

      // A (re)written pattern gets its implementations from this seed run;
      // drop any previous ones so replace mode cannot accumulate copies.
      this.db.execute('DELETE FROM pattern_implementations WHERE pattern_id = ?', [pattern.id]);
      this.db.execute(sql, params);
      return true;
    } catch (error) {
      logger.error('pattern-seeder', `Failed to insert pattern ${pattern.id}`, error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }

  /**
   * Insert a pattern implementation
   */
  private insertImplementation(patternId: string, implementation: RawImplementation): boolean {
    try {
      const sql = `
        INSERT OR REPLACE INTO pattern_implementations (
          id, pattern_id, language, approach, code, explanation,
          dependencies, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        crypto.randomUUID(),
        patternId,
        implementation.language ?? 'unknown',
        implementation.approach ?? 'default',
        implementation.code ?? '',
        implementation.explanation ?? '',
        JSON.stringify(implementation.dependencies ?? []),
        new Date().toISOString(),
      ];

      this.db.execute(sql, params);
      return true;
    } catch (error) {
      logger.error('pattern-seeder', `Failed to insert implementation for pattern ${patternId}`, error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }

  /**
   * Insert a pattern relationship
   */
  private insertRelationship(
    sourcePatternId: string,
    relationship: string | RawRelationship
  ): boolean {
    try {
      let targetPatternId: string;
      let type: string;
      let strength: number;
      let description: string;

      // Handle different relationship formats
      if (typeof relationship === 'string') {
        // Legacy format: relationship is target pattern name
        targetPatternId = relationship;
        type = 'related';
        strength = 1.0;
        description = `Related to ${relationship}`;
      } else if (relationship && typeof relationship === 'object') {
        // New format: relationship is an object
        targetPatternId =
          relationship.targetPatternId ??
          relationship.target_pattern_id ??
          relationship.patternId ??
          relationship.name ??
          'unknown';
        type = relationship.type ?? 'related';
        strength = relationship.strength ?? 1.0;
        description = relationship.description ?? `Related to ${targetPatternId}`;
      } else {
        logger.warn(
          'pattern-seeder',
          `Invalid relationship format for pattern ${sourcePatternId}`,
          { relationship: String(relationship) }
        );
        return false;
      }

      // Find target pattern ID by name if needed
      let actualTargetId: string;
      if (typeof targetPatternId === 'string' && targetPatternId.length > 0) {
        // Check if it's already an ID (assume IDs don't contain spaces and are lowercase)
        const isId = /^[a-z0-9_-]+$/.test(targetPatternId) && !targetPatternId.includes(' ');

        if (!isId) {
          // It's a pattern name, find the ID
          const targetPattern = this.db.queryOne<{ id: string }>(
            'SELECT id FROM patterns WHERE name = ?',
            [targetPatternId]
          );

          if (!targetPattern) {
            logger.warn(
              'pattern-seeder',
              `Target pattern not found: ${targetPatternId} (referenced by ${sourcePatternId})`
            );
            return false;
          }
          actualTargetId = targetPattern.id;
        } else {
          // Assume it's already an ID - but verify it exists
          actualTargetId = targetPatternId;
          const targetPatternExists = this.db.queryOne<{ id: string }>(
            'SELECT id FROM patterns WHERE id = ?',
            [actualTargetId]
          );
          if (!targetPatternExists) {
            logger.warn(
              'pattern-seeder',
              `Target pattern ID not found: ${actualTargetId} (referenced by ${sourcePatternId})`
            );
            return false;
          }
        }
      } else {
        logger.warn('pattern-seeder', `Invalid targetPatternId for pattern ${sourcePatternId}`, {
          targetPatternId: String(targetPatternId),
        });
        return false;
      }

      // Check if relationship already exists
      const existing = this.db.queryOne<{ id: string }>(
        'SELECT id FROM pattern_relationships WHERE source_pattern_id = ? AND target_pattern_id = ?',
        [sourcePatternId, actualTargetId]
      );

      if (existing) {
        return false; // Skip duplicate
      }

      const sql = `
        INSERT INTO pattern_relationships (
          id, source_pattern_id, target_pattern_id, type,
          strength, description, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        crypto.randomUUID(),
        sourcePatternId,
        actualTargetId,
        type,
        strength,
        description,
        new Date().toISOString(),
      ];

      this.db.execute(sql, params);
      return true;
    } catch (error) {
      logger.error('pattern-seeder', `Failed to insert relationship for pattern ${sourcePatternId}`, error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }

  /**
   * Get all pattern files
   */
  private getPatternFiles(): string[] {
    if (!fs.existsSync(this.config.patternsPath)) {
      // Distributions without data/patterns (e.g. the Claude Code plugin) ship only the prebuilt database.
      logger.info('pattern-seeder', `No patterns directory at ${this.config.patternsPath}; using existing database`);
      return [];
    }
    try {
      const files = fs
        .readdirSync(this.config.patternsPath)
        .filter(file => file.endsWith('.json'))
        .map(file => path.join(this.config.patternsPath, file));

      return files;
    } catch (error) {
      logger.error('pattern-seeder', 'Failed to read pattern files', error instanceof Error ? error : new Error(String(error)));
      return [];
    }
  }

  /**
   * Load pattern data from file
   */
  private loadPatternFile(filePath: string): unknown {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed: unknown = JSON.parse(content);

      // Basic validation that it's an object
      if (!isObject(parsed)) {
        throw new Error(
          `Invalid JSON structure in ${filePath}: expected object, got ${typeof parsed}`
        );
      }

      return parsed;
    } catch (error) {
      logger.error('pattern-seeder', `Failed to load pattern file ${filePath}`, error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }

  /**
   * Clear all pattern data
   */
  clearAll(): void {
    this.db.transaction(() => {
      this.db.execute('DELETE FROM pattern_relationships');
      this.db.execute('DELETE FROM pattern_implementations');
      this.db.execute('DELETE FROM patterns');
    });

    logger.info('pattern-seeder', 'All pattern data cleared');
  }

  /**
   * Get seeding statistics
   */
  getStats(): SeederStats {
    const patternCount = this.db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM patterns'
    );
    const implementationCount = this.db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM pattern_implementations'
    );
    const relationshipCount = this.db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM pattern_relationships'
    );

    const categoryStats = this.db.query<{ category: string; count: number }>(
      'SELECT category, COUNT(*) as count FROM patterns GROUP BY category ORDER BY count DESC'
    );

    const languageStats = this.db.query<{ language: string; count: number }>(
      'SELECT language, COUNT(*) as count FROM pattern_implementations GROUP BY language ORDER BY count DESC'
    );

    return {
      totalPatterns: patternCount?.count ?? 0,
      totalImplementations: implementationCount?.count ?? 0,
      totalRelationships: relationshipCount?.count ?? 0,
      patternsByCategory: categoryStats,
      implementationsByLanguage: languageStats,
    };
  }

  /**
   * Validate seeded data
   */
  validate(): ValidationResult {
    const errors: string[] = [];

    try {
      // Check for patterns without implementations
      const patternsWithoutImpl = this.db.query<{ id: string; name: string }>(
        `SELECT p.id, p.name FROM patterns p
         LEFT JOIN pattern_implementations pi ON p.id = pi.pattern_id
         WHERE pi.id IS NULL`
      );

      if (patternsWithoutImpl.length > 0) {
        errors.push(`${patternsWithoutImpl.length} patterns have no implementations`);
      }

      // Check for orphaned implementations
      const orphanedImpl = this.db.query<{ id: string; pattern_id: string }>(
        `SELECT pi.id, pi.pattern_id FROM pattern_implementations pi
         LEFT JOIN patterns p ON pi.pattern_id = p.id
         WHERE p.id IS NULL`
      );

      if (orphanedImpl.length > 0) {
        errors.push(`${orphanedImpl.length} implementations reference non-existent patterns`);
      }

      // Check for self-referencing relationships
      const selfRefs = this.db.query<{ id: string }>(
        `SELECT id FROM pattern_relationships
         WHERE source_pattern_id = target_pattern_id`
      );

      if (selfRefs.length > 0) {
        errors.push(`${selfRefs.length} relationships are self-referencing`);
      }

      // Check for invalid relationship types
      const typePlaceholders = RELATIONSHIP_TYPES.map(() => '?').join(', ');
      const invalidTypes = this.db.query<{ type: string; count: number }>(
        `SELECT type, COUNT(*) as count FROM pattern_relationships
         WHERE type NOT IN (${typePlaceholders})
         GROUP BY type`,
        RELATIONSHIP_TYPES
      );

      if (invalidTypes.length > 0) {
        errors.push(`${invalidTypes.length} relationships have invalid types`);
      }
    } catch (error) {
      errors.push(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

interface SeederResult {
  success: boolean;
  message: string;
  patternsInserted?: number;
  implementationsInserted?: number;
  relationshipsInserted?: number;
  filename?: string;
  error?: Error;
  fileResults?: SeederResult[];
  /** Basenames of pattern files that could not be read or parsed. */
  failedFiles?: string[];
  totalPatterns?: number;
  totalImplementations?: number;
  totalRelationships?: number;
}

interface BatchResult {
  patternsInserted: number;
  implementationsInserted: number;
  relationshipsInserted: number;
}

interface SeederStats {
  totalPatterns: number;
  totalImplementations: number;
  totalRelationships: number;
  patternsByCategory: Array<{ category: string; count: number }>;
  implementationsByLanguage: Array<{ language: string; count: number }>;
}

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// Default seeder configuration
const DEFAULT_SEEDER_CONFIG: SeederConfig = {
  patternsPath: resolvePatternsPath(import.meta.url),
  batchSize: 10,
  skipExisting: true,
};

// Factory function for creating seeder
export function createPatternSeeder(
  db: DatabaseManager,
  config?: Partial<SeederConfig>
): PatternSeeder {
  const finalConfig = { ...DEFAULT_SEEDER_CONFIG, ...config };
  return new PatternSeeder(db, finalConfig);
}
