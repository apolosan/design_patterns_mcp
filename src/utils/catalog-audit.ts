/**
 * Uniqueness audit of the catalog in data/patterns/*.json.
 *
 * The seeder uses INSERT OR REPLACE by id and reads files unsorted, so an id
 * repeated across several files makes the result depend on filesystem order.
 */
import fs from 'fs';
import path from 'path';

/** Fields compared to decide whether two copies of the same id really diverge. */
const COMPARED_FIELDS = [
  'name',
  'category',
  'description',
  'complexity',
  'when_to_use',
  'benefits',
  'drawbacks',
  'use_cases',
  'tags',
] as const;

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type RawPattern = { id: string } & { [key: string]: JsonValue | undefined };

export interface DuplicateReport {
  id: string;
  files: string[];
  divergentFields: string[];
}

export interface CatalogAuditReport {
  totalEntries: number;
  uniqueIds: number;
  duplicates: DuplicateReport[];
  idsWithoutOwnFile: string[];
}

/**
 * Converts a list field to string[]: text separated by \n, an array and an array
 * serialized as a string represent the same content.
 */
export function toList(value: JsonValue | undefined): string[] {
  if (value === undefined || value === null) return [];
  let v: JsonValue = value;
  if (typeof v === 'string') {
    const t = v.trim();
    if (t.startsWith('[')) {
      try {
        v = JSON.parse(t) as JsonValue;
      } catch {
        // text that merely starts with "[": stays a string
      }
    }
  }
  if (typeof v === 'string') return v.split('\n').map(s => s.trim()).filter(Boolean);
  if (Array.isArray(v)) return v.map(s => String(s).trim()).filter(Boolean);
  return [JSON.stringify(v)];
}

function normalizeValue(value: JsonValue | undefined): string {
  return JSON.stringify(toList(value));
}

function readEntries(file: string): RawPattern[] {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as RawPattern | RawPattern[];
  return Array.isArray(parsed) ? parsed : [parsed];
}

/** Audits a patterns directory and returns duplicates, divergences and ids without their own file. */
export function auditCatalog(patternsDir: string): CatalogAuditReport {
  const files = fs
    .readdirSync(patternsDir)
    .filter(f => f.endsWith('.json'))
    .sort();

  const byId = new Map<string, { file: string; entry: RawPattern }[]>();
  let totalEntries = 0;
  for (const file of files) {
    for (const entry of readEntries(path.join(patternsDir, file))) {
      totalEntries += 1;
      const list = byId.get(entry.id) ?? [];
      list.push({ file, entry });
      byId.set(entry.id, list);
    }
  }

  const duplicates: DuplicateReport[] = [];
  const idsWithoutOwnFile: string[] = [];
  for (const [id, copies] of [...byId.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (!copies.some(c => c.file === `${id}.json`)) idsWithoutOwnFile.push(id);
    if (copies.length < 2) continue;
    const divergentFields = COMPARED_FIELDS.filter(
      field => new Set(copies.map(c => normalizeValue(c.entry[field]))).size > 1
    );
    duplicates.push({ id, files: copies.map(c => c.file), divergentFields: [...divergentFields] });
  }

  return { totalEntries, uniqueIds: byId.size, duplicates, idsWithoutOwnFile };
}
