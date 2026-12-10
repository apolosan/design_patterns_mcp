import { describe, it, expect } from 'vitest';
import { classifyCandidate, normalizeName, type CatalogRef } from '../../src/utils/gap-analyze.js';

/** Rastreia: plano A3 — classificar candidato de livro como COVERED / PARTIAL / NEW contra o catálogo. */
const catalog: CatalogRef[] = [
  { id: 'dead-letter', name: 'Dead-Letter Queue', tags: ['error-handling'] },
  { id: 'human-in-the-loop-pattern', name: 'Human-in-the-Loop Pattern', tags: [] },
  { id: 'chain-of-thought', name: 'Chain of Thought', tags: ['reasoning'] },
  { id: 'prompt-caching', name: 'Prompt Caching', tags: [] },
  { id: 'tree-of-thought', name: 'Tree of Thoughts', tags: [] },
];

describe('normalizeName', () => {
  it('ignora caixa, pontuação, parênteses e o sufixo "pattern"', () => {
    expect(normalizeName('Human-in-the-Loop Pattern')).toBe('human in the loop');
    expect(normalizeName('Tree of Thoughts (ToT)')).toBe('tree of thoughts');
  });
});

describe('classifyCandidate', () => {
  it('COVERED quando o nome normalizado bate com id ou nome do catálogo', () => {
    expect(classifyCandidate('Human-in-the-Loop', catalog)).toMatchObject({ status: 'COVERED', match: 'human-in-the-loop-pattern' });
    expect(classifyCandidate('Dead-Letter', catalog)).toMatchObject({ status: 'COVERED', match: 'dead-letter' });
  });

  it('COVERED reconhece singular/plural (Thoughts x Thought)', () => {
    expect(classifyCandidate('Tree of Thoughts (ToT)', catalog)).toMatchObject({ status: 'COVERED', match: 'tree-of-thought' });
  });

  it('entre vários equivalentes, prefere o id idêntico ao nome do candidato', () => {
    const cat: CatalogRef[] = [
      { id: 'adapter-pattern-cloud-native', name: 'Adapter Pattern', tags: [] },
      { id: 'adapter', name: 'Adapter', tags: [] },
    ];
    expect(classifyCandidate('Adapter', cat)).toMatchObject({ status: 'COVERED', match: 'adapter' });
  });

  it('PARTIAL quando há forte sobreposição de palavras sem igualdade', () => {
    expect(classifyCandidate('Chain of Thought Prompting', catalog)).toMatchObject({ status: 'PARTIAL', match: 'chain-of-thought' });
  });

  it('NEW quando nada no catálogo se parece', () => {
    expect(classifyCandidate('Logits Masking', catalog)).toMatchObject({ status: 'NEW', match: null });
  });

  it('não confunde nomes que só compartilham uma palavra genérica', () => {
    expect(classifyCandidate('Routing', catalog).status).toBe('NEW');
  });
});
