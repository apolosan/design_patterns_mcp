import { describe, it, expect } from 'vitest';
import { mergeCopies, type PatternCopy } from '../../src/utils/catalog-merge.js';

/** Traces: plan A0 — deterministic merge rule (canonical <id>.json wins; lists become a union). */
const copy = (file: string, entry: Record<string, string | string[] | object>): PatternCopy => ({
  file,
  entry: { id: 'x', name: 'X', category: 'Structural', description: 'd', ...entry },
});

describe('mergeCopies', () => {
  it('picks the <id>.json file copy as canonical, regardless of input order', () => {
    const a = copy('grupo.json', { description: 'do grupo' });
    const b = copy('x.json', { description: 'canonical' });

    expect(mergeCopies('x', [a, b]).merged.description).toBe('canonical');
    expect(mergeCopies('x', [b, a]).merged.description).toBe('canonical');
  });

  it('unions lists without repeating items and always emits arrays', () => {
    const r = mergeCopies('x', [
      copy('x.json', { benefits: 'a\nb', tags: ['T1'] }),
      copy('g.json', { benefits: JSON.stringify(['b', 'c']), tags: ['t1', 't2'] }),
    ]);

    expect(r.merged.benefits).toEqual(['a', 'b', 'c']);
    expect(r.merged.tags).toEqual(['T1', 't2']);
  });

  it('cleans tags corrupted by a broken JSON array into tokens and removes duplicates', () => {
    const r = mergeCopies('x', [
      copy('x.json', { tags: ['["idempotency"', '"keyed"', '"data-engineering"]', 'idempotency', 'keyed'] }),
    ]);

    expect(r.merged.tags).toEqual(['idempotency', 'keyed', 'data-engineering']);
  });

  it('records a category conflict keeping the canonical one', () => {
    const r = mergeCopies('x', [
      copy('x.json', { category: 'Structural' }),
      copy('g.json', { category: 'Behavioral' }),
    ]);

    expect(r.merged.category).toBe('Structural');
    expect(r.conflicts).toEqual([{ field: 'category', kept: 'Structural', dropped: ['Behavioral'] }]);
  });

  it('without a canonical file, uses the most complete copy', () => {
    const r = mergeCopies('x', [
      copy('a.json', { description: 'curta' }),
      copy('b.json', { description: 'a much longer description', benefits: ['1', '2'] }),
    ]);

    expect(r.merged.description).toBe('a much longer description');
  });

  it('fills a scalar missing in the canonical copy with the value from another copy', () => {
    const r = mergeCopies('x', [
      copy('x.json', {}),
      copy('g.json', { complexity: 'Low' }),
    ]);

    expect(r.merged.complexity).toBe('Low');
    expect(r.conflicts).toEqual([]);
  });

  it('unions examples by language (canonical wins) and relationships by target+type', () => {
    const r = mergeCopies('x', [
      copy('x.json', {
        examples: { typescript: { language: 'typescript', code: 'A' } },
        relationships: [{ targetPatternId: 'y', type: 'uses' }],
      }),
      copy('g.json', {
        examples: { typescript: { language: 'typescript', code: 'B' }, python: { language: 'python', code: 'P' } },
        relationships: [
          { target_pattern_id: 'y', type: 'uses' },
          { targetPatternId: 'z', type: 'related' },
        ],
      }),
    ]);

    expect(Object.keys(r.merged.examples as object).sort()).toEqual(['python', 'typescript']);
    expect((r.merged.examples as { typescript: { code: string } }).typescript.code).toBe('A');
    expect(r.merged.relationships).toHaveLength(2);
  });
});
