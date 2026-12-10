import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { auditCatalog, type RawPattern } from '../../src/utils/catalog-audit.js';

/** Traces: plan A0 — seeding must not depend on filesystem order; relationships must not point to nonexistent ids. */
const dir = path.resolve(__dirname, '../../data/patterns');

describe('data/patterns catalog', () => {
  const report = auditCatalog(dir);

  it('each id appears in a single entry', () => {
    expect(report.duplicates.map(d => d.id)).toEqual([]);
  });

  it('each id lives in <id>.json', () => {
    expect(report.idsWithoutOwnFile).toEqual([]);
  });

  it('every relationship points to an existing pattern', () => {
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

  it('tags contain no leftovers of a broken JSON array', () => {
    const bad = fs
      .readdirSync(dir)
      .flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as RawPattern[])
      .filter(e => Array.isArray(e.tags) && e.tags.some(t => /[[\]"]/.test(String(t))))
      .map(e => e.id);
    expect(bad).toEqual([]);
  });

  it('categories have no spelling variants of the same label', () => {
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
    expect(cats).not.toContain('Architecture'); // canonical form: 'Architectural'
  });

  it('generic and smart-contract rate limiting are distinct patterns', () => {
    const read = (id: string): RawPattern =>
      (JSON.parse(fs.readFileSync(path.join(dir, `${id}.json`), 'utf8')) as RawPattern[])[0];
    expect(read('rate-limiting').category).toBe('Security');
    expect(read('smart-contract-rate-limiting').category).toBe('Smart Contract Security');
  });
});
