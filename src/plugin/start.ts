/**
 * Claude Code plugin launcher: starts the bundled MCP server as a child process
 * (inherited stdio) with the plugin's own database in read-only mode.
 * Bundled into plugin/bin/start.js by scripts/build-plugin.mjs.
 *
 * The database is read-only because the catalog does not change at runtime, and because Claude Code can shut down
 * the server at any moment (a write during shutdown has already corrupted a test database).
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
