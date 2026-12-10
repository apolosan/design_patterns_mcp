#!/usr/bin/env node
/**
 * CLI: consolida cada id de data/patterns em um único arquivo `<id>.json`.
 * Uso: catalog-merge [dir] [--write] [--report <arquivo.json>]. Sem --write é dry-run.
 */
import fs from 'fs';
import path from 'path';
import type { RawPattern } from '../utils/catalog-audit.js';
import { mergeCopies, type MergeConflict, type PatternCopy } from '../utils/catalog-merge.js';

const args = process.argv.slice(2);
const write = args.includes('--write');
const reportIdx = args.indexOf('--report');
const reportPath = reportIdx >= 0 ? args[reportIdx + 1] : undefined;
const dir = args.find((a, i) => !a.startsWith('--') && i !== reportIdx + 1) ?? './data/patterns';

const byId = new Map<string, PatternCopy[]>();
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as RawPattern | RawPattern[];
  for (const entry of Array.isArray(parsed) ? parsed : [parsed]) {
    byId.set(entry.id, [...(byId.get(entry.id) ?? []), { file, entry }]);
  }
}

const conflicts: { id: string; files: string[]; conflicts: MergeConflict[] }[] = [];
const outputs = new Map<string, RawPattern>();
for (const [id, copies] of byId) {
  const { merged, conflicts: c } = mergeCopies(id, copies);
  outputs.set(`${id}.json`, merged);
  if (c.length > 0) conflicts.push({ id, files: copies.map(x => x.file), conflicts: c });
}

const stale = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !outputs.has(f));
console.log(`ids=${outputs.size} arquivos a remover=${stale.length} ids com conflito de escalar=${conflicts.length}`);

if (write) {
  for (const [file, entry] of outputs) fs.writeFileSync(path.join(dir, file), `${JSON.stringify([entry], null, 2)}\n`);
  for (const file of stale) fs.rmSync(path.join(dir, file));
  console.log('catálogo consolidado');
}
if (reportPath) fs.writeFileSync(reportPath, `${JSON.stringify({ conflicts }, null, 2)}\n`);
