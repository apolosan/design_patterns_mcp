import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { DatabaseManager } from '../../src/services/database-manager.js';

/**
 * Rastreia: defeito achado no plugin — o Claude Code encerra o servidor durante o export em close();
 * writeFile trunca antes de escrever e deixou o banco do catálogo com 0 bytes.
 */
describe('DatabaseManager.close export', () => {
  let dir: string;
  let file: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dbm-export-'));
    file = path.join(dir, 'x.db');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  async function openWithRow(options?: { readonly?: boolean }): Promise<DatabaseManager> {
    const db = new DatabaseManager({ filename: file, options });
    await db.initialize();
    db.execute('CREATE TABLE IF NOT EXISTS t (v TEXT)');
    db.execute("INSERT INTO t (v) VALUES ('kept')");
    return db;
  }

  it('grava o banco e não deixa arquivos temporários para trás', async () => {
    const db = await openWithRow();
    await db.close();

    expect(fs.statSync(file).size).toBeGreaterThan(0);
    expect(fs.readdirSync(dir)).toEqual(['x.db']);
  });

  it('se a gravação falhar no meio, o banco anterior continua íntegro', async () => {
    const first = await openWithRow();
    await first.close();
    const before = fs.readFileSync(file);

    const second = new DatabaseManager({ filename: file });
    await second.initialize();
    second.execute("INSERT INTO t (v) VALUES ('lost')");
    vi.spyOn(fs.promises, 'writeFile').mockRejectedValueOnce(new Error('killed mid-write'));
    await expect(second.close()).rejects.toThrow(/killed mid-write/);

    expect(fs.readFileSync(file).equals(before)).toBe(true);
    expect(fs.readdirSync(dir)).toEqual(['x.db']);
  });

  it('em modo readonly não grava nada ao fechar', async () => {
    const first = await openWithRow();
    await first.close();
    const before = fs.readFileSync(file);

    const ro = new DatabaseManager({ filename: file, options: { readonly: true } });
    await ro.initialize();
    ro.execute("INSERT INTO t (v) VALUES ('ephemeral')");
    await ro.close();

    expect(fs.readFileSync(file).equals(before)).toBe(true);
  });
});
