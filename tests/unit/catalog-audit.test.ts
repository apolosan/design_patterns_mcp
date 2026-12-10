import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { auditCatalog } from '../../src/utils/catalog-audit.js';

/** Rastreia: plano A0 — ids duplicados entre arquivos tornam o seed dependente da ordem do filesystem. */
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

  it('reporta ids definidos em mais de um arquivo com os arquivos de origem', () => {
    write('adapter.json', [p('adapter')]);
    write('gof.json', [p('adapter'), p('facade')]);

    const r = auditCatalog(dir);

    expect(r.uniqueIds).toBe(2);
    expect(r.totalEntries).toBe(3);
    expect(r.duplicates).toHaveLength(1);
    expect(r.duplicates[0]).toMatchObject({ id: 'adapter', files: ['adapter.json', 'gof.json'] });
  });

  it('trata array serializado em string e texto separado por \\n como o mesmo conteúdo', () => {
    write('a.json', [p('x', { benefits: 'um\ndois' })]);
    write('b.json', [p('x', { benefits: ['um', 'dois'] })]);
    write('c.json', [p('x', { benefits: JSON.stringify(['um', 'dois']) })]);

    const r = auditCatalog(dir);

    expect(r.duplicates[0]?.divergentFields).toEqual([]);
  });

  it('aponta campos com conteúdo realmente divergente entre as cópias', () => {
    write('a.json', [p('x', { category: 'Structural' })]);
    write('b.json', [p('x', { category: 'Behavioral' })]);

    const r = auditCatalog(dir);

    expect(r.duplicates[0]?.divergentFields).toEqual(['category']);
  });

  it('sinaliza ids sem arquivo próprio <id>.json', () => {
    write('gof.json', [p('facade')]);

    expect(auditCatalog(dir).idsWithoutOwnFile).toEqual(['facade']);
  });
});
