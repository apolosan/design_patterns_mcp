/**
 * Regra de merge determinística para ids de pattern repetidos entre arquivos.
 *
 * - Cópia canônica: arquivo `<id>.json`; sem ele, a cópia mais completa (desempate: nome do arquivo).
 * - Escalares (name/category/description/complexity): vence a canônica; ausente nela, a primeira não vazia.
 * - Listas: união sem repetição, sempre emitidas como array.
 * - examples: união por linguagem (canônica vence). relationships: união por alvo+tipo.
 * - Demais campos: o da canônica, ou o primeiro disponível.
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

/** Mescla todas as cópias de um id numa única entrada, registrando conflitos de escalares. */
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
        // tags vieram de array JSON quebrado por vírgula na origem: remove [ ] e aspas das pontas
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
