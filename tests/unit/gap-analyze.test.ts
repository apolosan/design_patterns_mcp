import { describe, it, expect } from 'vitest';
import { classifyCandidate, normalizeName, type CatalogRef } from '../../src/utils/gap-analyze.js';

/** Traces: plan A3 — classify a book candidate as COVERED / PARTIAL / NEW against the catalog. */
const catalog: CatalogRef[] = [
  { id: 'dead-letter', name: 'Dead-Letter Queue', tags: ['error-handling'] },
  { id: 'human-in-the-loop-pattern', name: 'Human-in-the-Loop Pattern', tags: [] },
  { id: 'chain-of-thought', name: 'Chain of Thought', tags: ['reasoning'] },
  { id: 'prompt-caching', name: 'Prompt Caching', tags: [] },
  { id: 'tree-of-thought', name: 'Tree of Thoughts', tags: [] },
];

describe('normalizeName', () => {
  it('ignores case, punctuation, parentheses and the "pattern" suffix', () => {
    expect(normalizeName('Human-in-the-Loop Pattern')).toBe('human in the loop');
    expect(normalizeName('Tree of Thoughts (ToT)')).toBe('tree of thoughts');
  });
});

describe('classifyCandidate', () => {
  it('COVERED when the normalized name matches a catalog id or name', () => {
    expect(classifyCandidate('Human-in-the-Loop', catalog)).toMatchObject({ status: 'COVERED', match: 'human-in-the-loop-pattern' });
    expect(classifyCandidate('Dead-Letter', catalog)).toMatchObject({ status: 'COVERED', match: 'dead-letter' });
  });

  it('COVERED recognizes singular/plural (Thoughts x Thought)', () => {
    expect(classifyCandidate('Tree of Thoughts (ToT)', catalog)).toMatchObject({ status: 'COVERED', match: 'tree-of-thought' });
  });

  it('among several equivalents, prefers the id identical to the candidate name', () => {
    const cat: CatalogRef[] = [
      { id: 'adapter-pattern-cloud-native', name: 'Adapter Pattern', tags: [] },
      { id: 'adapter', name: 'Adapter', tags: [] },
    ];
    expect(classifyCandidate('Adapter', cat)).toMatchObject({ status: 'COVERED', match: 'adapter' });
  });

  it('PARTIAL when there is strong word overlap without equality', () => {
    expect(classifyCandidate('Chain of Thought Prompting', catalog)).toMatchObject({ status: 'PARTIAL', match: 'chain-of-thought' });
  });

  it('NEW when nothing in the catalog looks similar', () => {
    expect(classifyCandidate('Logits Masking', catalog)).toMatchObject({ status: 'NEW', match: null });
  });

  it('does not confuse names that only share a generic word', () => {
    expect(classifyCandidate('Routing', catalog).status).toBe('NEW');
  });
});
