/**
 * Launcher do plugin do Claude Code: inicia o servidor MCP empacotado como processo filho
 * (stdio herdado) com o banco do próprio plugin em modo somente leitura.
 * Empacotado em plugin/bin/start.js por scripts/build-plugin.mjs.
 *
 * O banco é read-only porque o catálogo não muda em runtime, e porque o Claude Code pode encerrar
 * o servidor a qualquer momento (uma gravação no encerramento já corrompeu um banco de teste).
 */
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const child = spawn(process.execPath, [path.join(root, 'dist', 'mcp-server.js')], {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_PATH: path.join(root, 'data', 'design-patterns.db'),
    DATABASE_READONLY: 'true',
    PATTERNS_MODEL_DIR: path.join(root, 'models'),
    TRANSPORT_MODE: 'stdio',
  },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exit(code ?? 0));
