import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { auditCatalog, type RawPattern } from '../../src/utils/catalog-audit.js';

/** Rastreia: plano A0 — seed não pode depender da ordem do filesystem; relações não podem apontar para ids inexistentes. */
const dir = path.resolve(__dirname, '../../data/patterns');

describe('catálogo data/patterns', () => {
  const report = auditCatalog(dir);

  it('cada id aparece em uma única entrada', () => {
    expect(report.duplicates.map(d => d.id)).toEqual([]);
  });

  it('cada id vive em <id>.json', () => {
    expect(report.idsWithoutOwnFile).toEqual([]);
  });

  it('toda relação aponta para um pattern existente', () => {
    const entries = fs
      .readdirSync(dir)
      .filter(f => f.endsWith('.json'))
      .flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as RawPattern[]);
    const ids = new Set(entries.map(e => e.id));
    const orphans = entries.flatMap(e =>
      (Array.isArray(e.relationships) ? e.relationships : []).flatMap(r => {
        if (typeof r !== 'object' || r === null || Array.isArray(r)) return [];
        const target = r.targetPatternId ?? r.target_pattern_id ?? r.patternId;
        return typeof target === 'string' && !ids.has(target) ? [`${e.id} -> ${target}`] : [];
      })
    );
    expect(orphans).toEqual([]);
  });

  it('tags não contêm restos de array JSON quebrado', () => {
    const bad = fs
      .readdirSync(dir)
      .flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as RawPattern[])
      .filter(e => Array.isArray(e.tags) && e.tags.some(t => /[[\]"]/.test(String(t))))
      .map(e => e.id);
    expect(bad).toEqual([]);
  });

  it('categorias não têm variantes de grafia do mesmo rótulo', () => {
    const cats = [
      ...new Set(
        fs
          .readdirSync(dir)
          .flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as RawPattern[])
          .map(e => String(e.category))
      ),
    ];
    const byKey = new Map<string, string[]>();
    for (const c of cats) {
      const key = c.toLowerCase().replace(/[^a-z0-9]/g, '');
      byKey.set(key, [...(byKey.get(key) ?? []), c]);
    }
    const collisions = [...byKey.values()].filter(v => v.length > 1);
    expect(collisions).toEqual([]);
    expect(cats).not.toContain('Architecture'); // forma canônica: 'Architectural'
  });

  it('rate limiting genérico e de smart contract são patterns distintos', () => {
    const read = (id: string): RawPattern =>
      (JSON.parse(fs.readFileSync(path.join(dir, `${id}.json`), 'utf8')) as RawPattern[])[0];
    expect(read('rate-limiting').category).toBe('Security');
    expect(read('smart-contract-rate-limiting').category).toBe('Smart Contract Security');
  });
});
