#!/usr/bin/env node
/** CLI: classifies candidates from .agent/gaps/books/candidates-*.jsonl against data/patterns. */
import fs from 'fs';
import path from 'path';
import { classifyCandidate, type CatalogRef, type GapResult } from '../utils/gap-analyze.js';

interface Candidate {
  name: string;
  source_book: string;
  source_chapter: string;
  source_line: number;
}

const booksDir = '.agent/gaps/books';
const catalog: CatalogRef[] = fs
  .readdirSync('data/patterns')
  .filter(f => f.endsWith('.json'))
  .flatMap(f => JSON.parse(fs.readFileSync(path.join('data/patterns', f), 'utf8')) as { id: string; name: string; tags?: string[] }[])
  .map(p => ({ id: p.id, name: p.name, tags: p.tags ?? [] }));

const overrides = JSON.parse(
  fs.readFileSync(path.join(booksDir, 'overrides.json'), 'utf8')
) as Record<string, { status: GapResult['status']; match: string | null }>;

const rows: (Candidate & GapResult)[] = [];
for (const f of fs.readdirSync(booksDir).filter(n => n.startsWith('candidates-') && n.endsWith('.jsonl')).sort()) {
  for (const line of fs.readFileSync(path.join(booksDir, f), 'utf8').split('\n').filter(Boolean)) {
    const c = JSON.parse(line) as Candidate;
    const o = overrides[`${c.source_book}|${c.name}`];
    rows.push({ ...c, ...classifyCandidate(c.name, catalog), ...(o ? { status: o.status, match: o.match, score: -1 } : {}) });
  }
}

fs.writeFileSync(path.join(booksDir, 'gaps.jsonl'), `${rows.map(r => JSON.stringify(r)).join('\n')}\n`);
const books = [...new Set(rows.map(r => r.source_book))];
for (const b of books) {
  const r = rows.filter(x => x.source_book === b);
  const n = (s: string): number => r.filter(x => x.status === s).length;
  console.log(`${b.padEnd(18)} total=${r.length} COVERED=${n('COVERED')} PARTIAL=${n('PARTIAL')} NEW=${n('NEW')}`);
}
