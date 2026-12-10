/**
 * Gap analysis: compares pattern names extracted from books against the catalog.
 * shortcut: lexical similarity only (name/id/tags); embeddings are left out and PARTIAL results
 * go through human review. Upgrade to embeddings if review gets expensive.
 */
export interface CatalogRef {
  id: string;
  name: string;
  tags: string[];
}

export type GapStatus = 'COVERED' | 'PARTIAL' | 'NEW';

export interface GapResult {
  status: GapStatus;
  match: string | null;
  score: number;
}

const STOP = new Set(['pattern', 'patterns', 'the', 'a', 'an', 'of', 'and', 'for', 'in', 'to']);

/** Normalizes: lowercase, no parentheses, no punctuation, no "pattern" suffix. */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(w => w !== '' && w !== 'pattern' && w !== 'patterns')
    .join(' ');
}

const stem = (w: string): string => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const tokens = (s: string): string[] =>
  normalizeName(s)
    .split(' ')
    .filter(w => w !== '' && !STOP.has(w))
    .map(stem);

/** Equality key: stemmed tokens, order preserved (stopwords are kept so "in the loop" matches). */
const key = (s: string): string =>
  normalizeName(s)
    .split(' ')
    .map(stem)
    .join(' ');

/** Fraction of the smaller set's words contained in the larger one. */
function containment(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const [small, big] = a.length <= b.length ? [a, b] : [b, a];
  const set = new Set(big);
  return small.filter(t => set.has(t)).length / small.length;
}

/** Classifies a candidate against the catalog. PARTIAL requires ≥2 shared words and ≥0.66 containment. */
export function classifyCandidate(candidate: string, catalog: CatalogRef[]): GapResult {
  const ck = key(candidate);
  const exactId = catalog.find(p => p.id === ck.replace(/ /g, '-'));
  if (exactId) return { status: 'COVERED', match: exactId.id, score: 1 };
  const ct = tokens(candidate);
  let best: GapResult = { status: 'NEW', match: null, score: 0 };

  for (const p of catalog) {
    if (key(p.name) === ck || key(p.id.replace(/-/g, ' ')) === ck) {
      return { status: 'COVERED', match: p.id, score: 1 };
    }
    const pt = tokens(`${p.name} ${p.id.replace(/-/g, ' ')}`);
    const common = ct.filter(t => pt.includes(t)).length;
    const score = containment(ct, [...new Set(pt)]);
    if (common >= 2 && score >= 0.66 && score > best.score) best = { status: 'PARTIAL', match: p.id, score };
  }
  return best;
}
