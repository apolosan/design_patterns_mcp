#!/usr/bin/env node
/** CLI: audita unicidade de ids em data/patterns. Uso: catalog-audit [dir] [--json] */
import { auditCatalog } from '../utils/catalog-audit.js';

const args = process.argv.slice(2);
const json = args.includes('--json');
const dir = args.find(a => !a.startsWith('--')) ?? './data/patterns';
const r = auditCatalog(dir);

if (json) {
  console.log(JSON.stringify(r, null, 2));
} else {
  const divergent = r.duplicates.filter(d => d.divergentFields.length > 0);
  console.log(`entradas=${r.totalEntries} ids=${r.uniqueIds} ids duplicados=${r.duplicates.length}`);
  console.log(`duplicados com conteúdo divergente=${divergent.length}; sem arquivo próprio=${r.idsWithoutOwnFile.length}`);
}
process.exitCode = r.duplicates.length > 0 ? 1 : 0;
