/**
 * Deterministic merge rule for pattern ids repeated across files.
 *
 * - Canonical copy: the `<id>.json` file; without it, the most complete copy (tie-break: file name).
 * - Scalars (name/category/description/complexity): the canonical copy wins; if absent there, the first non-empty one.
 * - Lists: union without duplicates, always emitted as an array.
 * - examples: union by language (canonical wins). relationships: union by target+type.
 * - Other fields: the canonical one, or the first available.
 */
import { toList, type JsonValue, type RawPattern } from './catalog-audit.js';

export interface PatternCopy {
  file: string;
  entry: RawPattern;
}

export interface MergeConflict {
  field: string;
  kept: string;
  dropped: string[];
}

export interface MergeResult {
  merged: RawPattern;
  conflicts: MergeConflict[];
}

const SCALAR_FIELDS = ['name', 'category', 'description', 'complexity'] as const;
const LIST_FIELDS = ['when_to_use', 'benefits', 'drawbacks', 'use_cases', 'tags'] as const;
const HANDLED = new Set<string>(['id', 'examples', 'relationships', ...SCALAR_FIELDS, ...LIST_FIELDS]);

type JsonObject = { [key: string]: JsonValue };
const isObject = (v: JsonValue | undefined): v is JsonObject =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const text = (v: JsonValue | undefined): string => (typeof v === 'string' ? v.trim() : '');

function richness(entry: RawPattern): number {
  const lists = LIST_FIELDS.reduce((n, f) => n + toList(entry[f]).length, 0);
  const examples = isObject(entry.examples) ? Object.keys(entry.examples).length : 0;
  const rels = Array.isArray(entry.relationships) ? entry.relationships.length : 0;
  return text(entry.description).length + 20 * lists + 50 * examples + 10 * rels;
}

function orderCopies(id: string, copies: PatternCopy[]): PatternCopy[] {
  const own = `${id}.json`;
  const hasOwn = copies.some(c => c.file === own);
  return [...copies].sort((a, b) => {
    if (hasOwn && (a.file === own) !== (b.file === own)) return a.file === own ? -1 : 1;
    if (!hasOwn) {
      const d = richness(b.entry) - richness(a.entry);
      if (d !== 0) return d;
    }
    return a.file.localeCompare(b.file);
  });
}

function relationshipKey(rel: JsonValue): string {
  if (typeof rel === 'string') return `${rel}|`;
  if (!isObject(rel)) return JSON.stringify(rel);
  const target = rel.targetPatternId ?? rel.target_pattern_id ?? rel.patternId ?? rel.name ?? '';
  return `${String(target)}|${String(rel.type ?? '')}`;
}

/** Merges all copies of an id into a single entry, recording scalar conflicts. */
export function mergeCopies(id: string, copies: PatternCopy[]): MergeResult {
  const ordered = orderCopies(id, copies);
  const merged: RawPattern = { id };
  const conflicts: MergeConflict[] = [];

  for (const field of SCALAR_FIELDS) {
    const values = ordered.map(c => c.entry[field]).filter(v => v !== undefined && v !== null && text(v) !== '' || typeof v === 'number');
    if (values.length === 0) continue;
    const kept = values[0] as JsonValue;
    merged[field] = kept;
    const dropped = [...new Set(values.slice(1).map(v => String(v)).filter(v => v !== String(kept)))];
    if (dropped.length > 0) conflicts.push({ field, kept: String(kept), dropped });
  }

  for (const field of LIST_FIELDS) {
    const seen = new Set<string>();
    const items: string[] = [];
    for (const c of ordered) {
      for (const raw of toList(c.entry[field])) {
        // tags came from a JSON array split on commas at the source: strip [ ] and edge quotes
        const item = field === 'tags' ? raw.replace(/^[[\s"']+|[\]\s"']+$/g, '') : raw;
        if (item === '') continue;
        const key = item.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          items.push(item);
        }
      }
    }
    if (items.length > 0) merged[field] = items;
  }

  const examples: JsonObject = {};
  for (const c of ordered) {
    if (!isObject(c.entry.examples)) continue;
    for (const [lang, ex] of Object.entries(c.entry.examples)) if (!(lang in examples)) examples[lang] = ex;
  }
  if (Object.keys(examples).length > 0) merged.examples = examples;

  const relSeen = new Set<string>();
  const rels: JsonValue[] = [];
  for (const c of ordered) {
    if (!Array.isArray(c.entry.relationships)) continue;
    for (const rel of c.entry.relationships) {
      const key = relationshipKey(rel);
      if (!relSeen.has(key)) {
        relSeen.add(key);
        rels.push(rel);
      }
    }
  }
  if (rels.length > 0) merged.relationships = rels;

  for (const c of ordered) {
    for (const [k, v] of Object.entries(c.entry)) {
      if (!HANDLED.has(k) && v !== undefined && !(k in merged)) merged[k] = v;
    }
  }

  return { merged, conflicts };
}
