/**
 * Auditoria de unicidade do catálogo em data/patterns/*.json.
 *
 * O seeder usa INSERT OR REPLACE por id e lê os arquivos sem ordenar, então um id
 * repetido em vários arquivos faz o resultado depender da ordem do filesystem.
 */
import fs from 'fs';
import path from 'path';

/** Campos comparados para decidir se duas cópias do mesmo id realmente divergem. */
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
 * Converte um campo de lista em string[]: texto separado por \n, array e array
 * serializado em string representam o mesmo conteúdo.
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
        // texto que apenas começa com "[": permanece string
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

/** Audita um diretório de patterns e devolve duplicatas, divergências e ids sem arquivo próprio. */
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
