#!/usr/bin/env node
/** CLI: audits id uniqueness in data/patterns. Usage: catalog-audit [dir] [--json] */
import { auditCatalog } from '../utils/catalog-audit.js';

const args = process.argv.slice(2);
const json = args.includes('--json');
const dir = args.find(a => !a.startsWith('--')) ?? './data/patterns';
const r = auditCatalog(dir);

if (json) {
  console.log(JSON.stringify(r, null, 2));
} else {
  const divergent = r.duplicates.filter(d => d.divergentFields.length > 0);
  console.log(`entries=${r.totalEntries} ids=${r.uniqueIds} duplicate ids=${r.duplicates.length}`);
  console.log(`duplicates with divergent content=${divergent.length}; without own file=${r.idsWithoutOwnFile.length}`);
}
process.exitCode = r.duplicates.length > 0 ? 1 : 0;
