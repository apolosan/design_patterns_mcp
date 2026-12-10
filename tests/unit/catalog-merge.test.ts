import { describe, it, expect } from 'vitest';
import { mergeCopies, type PatternCopy } from '../../src/utils/catalog-merge.js';

/** Rastreia: plano A0 — regra de merge determinística (canônico <id>.json vence; listas viram união). */
const copy = (file: string, entry: Record<string, string | string[] | object>): PatternCopy => ({
  file,
  entry: { id: 'x', name: 'X', category: 'Structural', description: 'd', ...entry },
});

describe('mergeCopies', () => {
  it('escolhe a cópia do arquivo <id>.json como canônica, independente da ordem de entrada', () => {
    const a = copy('grupo.json', { description: 'do grupo' });
    const b = copy('x.json', { description: 'canônica' });

    expect(mergeCopies('x', [a, b]).merged.description).toBe('canônica');
    expect(mergeCopies('x', [b, a]).merged.description).toBe('canônica');
  });

  it('une listas sem repetir itens e emite sempre arrays', () => {
    const r = mergeCopies('x', [
      copy('x.json', { benefits: 'a\nb', tags: ['T1'] }),
      copy('g.json', { benefits: JSON.stringify(['b', 'c']), tags: ['t1', 't2'] }),
    ]);

    expect(r.merged.benefits).toEqual(['a', 'b', 'c']);
    expect(r.merged.tags).toEqual(['T1', 't2']);
  });

  it('limpa tags corrompidas por array JSON quebrado em tokens e remove repetidas', () => {
    const r = mergeCopies('x', [
      copy('x.json', { tags: ['["idempotency"', '"keyed"', '"data-engineering"]', 'idempotency', 'keyed'] }),
    ]);

    expect(r.merged.tags).toEqual(['idempotency', 'keyed', 'data-engineering']);
  });

  it('registra conflito de categoria mantendo a da cópia canônica', () => {
    const r = mergeCopies('x', [
      copy('x.json', { category: 'Structural' }),
      copy('g.json', { category: 'Behavioral' }),
    ]);

    expect(r.merged.category).toBe('Structural');
    expect(r.conflicts).toEqual([{ field: 'category', kept: 'Structural', dropped: ['Behavioral'] }]);
  });

  it('sem arquivo canônico, usa a cópia mais completa', () => {
    const r = mergeCopies('x', [
      copy('a.json', { description: 'curta' }),
      copy('b.json', { description: 'descrição bem mais longa', benefits: ['1', '2'] }),
    ]);

    expect(r.merged.description).toBe('descrição bem mais longa');
  });

  it('preenche escalar ausente na canônica com o valor de outra cópia', () => {
    const r = mergeCopies('x', [
      copy('x.json', {}),
      copy('g.json', { complexity: 'Low' }),
    ]);

    expect(r.merged.complexity).toBe('Low');
    expect(r.conflicts).toEqual([]);
  });

  it('une examples por linguagem (canônica vence) e relationships por alvo+tipo', () => {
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
