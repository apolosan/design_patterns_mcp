import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { auditCatalog } from '../../src/utils/catalog-audit.js';

/** Traces: plan A0 — ids duplicated across files make seeding depend on filesystem order. */
describe('auditCatalog', () => {
  let dir: string;
  const write = (file: string, body: object[]): void =>
    fs.writeFileSync(path.join(dir, file), JSON.stringify(body));
  const p = (id: string, extra: Record<string, string | string[]> = {}): Record<string, unknown> => ({
    id,
    name: id,
    category: 'Structural',
    description: `desc ${id}`,
    ...extra,
  });

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'catalog-audit-'));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('reports ids defined in more than one file along with the source files', () => {
    write('adapter.json', [p('adapter')]);
    write('gof.json', [p('adapter'), p('facade')]);

    const r = auditCatalog(dir);

    expect(r.uniqueIds).toBe(2);
    expect(r.totalEntries).toBe(3);
    expect(r.duplicates).toHaveLength(1);
    expect(r.duplicates[0]).toMatchObject({ id: 'adapter', files: ['adapter.json', 'gof.json'] });
  });

  it('treats an array serialized as a string and text separated by \\n as the same content', () => {
    write('a.json', [p('x', { benefits: 'um\ndois' })]);
    write('b.json', [p('x', { benefits: ['um', 'dois'] })]);
    write('c.json', [p('x', { benefits: JSON.stringify(['um', 'dois']) })]);

    const r = auditCatalog(dir);

    expect(r.duplicates[0]?.divergentFields).toEqual([]);
  });

  it('flags fields with really divergent content between copies', () => {
    write('a.json', [p('x', { category: 'Structural' })]);
    write('b.json', [p('x', { category: 'Behavioral' })]);

    const r = auditCatalog(dir);

    expect(r.duplicates[0]?.divergentFields).toEqual(['category']);
  });

  it('flags ids without their own <id>.json file', () => {
    write('gof.json', [p('facade')]);

    expect(auditCatalog(dir).idsWithoutOwnFile).toEqual(['facade']);
  });
});
