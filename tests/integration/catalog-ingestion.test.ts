import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { validatePattern } from '../../src/utils/pattern-schema-validation.js';
import type { RawPattern } from '../../src/utils/catalog-audit.js';

/**
 * Traces: plan A4/A5 — NEW patterns from docs/v0.8.0/GAP_REPORT.md ingested with source, trade-offs and valid relationships.
 */
const NEW_FROM_BOOKS = [
  // Data Engineering Design Patterns
  'wrapper', 'incremental-sessionizer', 'pseudo-anonymizer', 'bucket', 'sorter', 'manifest',
  // Generative AI Design Patterns
  'logits-masking', 'grammar', 'style-transfer', 'reverse-neutralization', 'content-optimization',
  'indexing-at-scale', 'index-aware-retrieval', 'node-postprocessing', 'trustworthy-generation', 'deep-search',
  'evol-instruct', 'llm-as-judge', 'prompt-optimization', 'code-execution', 'small-language-model',
  'prompt-caching', 'inference-optimization', 'degradation-testing', 'template-generation',
  'assembled-reformat', 'self-check',
  // Mastering Design Patterns for Layered Testing
  'risk-based-layer-coverage', 'layered-testing', 'shift-left-testing', 'contract-testing',
  // Software Design for Python Programmers
  'backtracking', 'mutual-exclusion', 'deadlock-avoidance',
] as const;

const dir = path.resolve(__dirname, '../../data/patterns');
const all = new Map<string, RawPattern>(
  fs
    .readdirSync(dir)
    .flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as RawPattern[])
    .map(p => [p.id, p])
);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

describe('patterns ingested from books (v0.8.0)', () => {
  it('there are 34, without duplicates', () => {
    expect(new Set(NEW_FROM_BOOKS).size).toBe(34);
  });

  it.each(NEW_FROM_BOOKS)('%s exists, passes the schema and documents problem, trade-offs and source', id => {
    const p = all.get(id);
    expect(p, `${id} ausente em data/patterns`).toBeDefined();
    if (!p) return;

    expect(validatePattern(p).errors).toEqual([]);
    expect(String(p.description).length).toBeGreaterThanOrEqual(80);
    expect(list(p.when_to_use).length).toBeGreaterThanOrEqual(2);
    expect(list(p.benefits).length).toBeGreaterThanOrEqual(2);
    expect(list(p.drawbacks).length).toBeGreaterThanOrEqual(2);
    expect(String(p.source ?? '')).toMatch(/\S{10,}/);
  });

  it.each(NEW_FROM_BOOKS)('%s has at least one relationship and all point to existing patterns', id => {
    const rels = (all.get(id)?.relationships ?? []) as { targetPatternId?: string }[];
    expect(rels.length).toBeGreaterThanOrEqual(1);
    for (const r of rels) expect(all.has(String(r.targetPatternId)), `${id} -> ${String(r.targetPatternId)}`).toBe(true);
  });
});
