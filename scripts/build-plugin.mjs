#!/usr/bin/env bun
/**
 * Generates plugin/ (the folder the marketplace distributes): bundled server, launcher, database
 * of the catalog (read-only at runtime), embeddings model and package.json/bun.lock with script-free dependencies only.
 * Hand-written files (.claude-plugin/, .mcp.json, skills/) are not touched.
 *
 * Why bundle: @xenova/transformers imports `sharp`, which needs an install script,
 * and Claude Code installs dependencies with --ignore-scripts. `sharp` is only used for images, so
 * becomes an empty stub in the bundle.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dir, '..');
const out = path.join(root, 'plugin');
const rootPkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const EXTERNAL = ['@modelcontextprotocol/sdk', 'sql.js', 'onnxruntime-node', 'onnxruntime-web'];

async function bundle(entry, file, external) {
  const result = await Bun.build({
    entrypoints: [path.join(root, entry)],
    outdir: path.dirname(path.join(out, file)),
    naming: path.basename(file),
    target: 'node',
    format: 'esm',
    external,
    plugins: [{
      name: 'stub-sharp',
      setup(b) {
        b.onResolve({ filter: /^sharp$/ }, () => ({ path: 'sharp', namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default {};', loader: 'js' }));
      },
    }],
  });
  if (!result.success) throw new Error(result.logs.join('\n'));
}

const installed = name => JSON.parse(fs.readFileSync(path.join(root, 'node_modules', name, 'package.json'), 'utf8')).version;

fs.mkdirSync(out, { recursive: true });
await bundle('src/mcp-server.ts', 'dist/mcp-server.js', [...EXTERNAL, ...EXTERNAL.map(e => `${e}/*`)]);
await bundle('src/plugin/start.ts', 'bin/start.js', []);

// plugin.json (hand-written) follows the package.json version: Claude Code only updates when it changes.
const manifestPath = path.join(out, '.claude-plugin', 'plugin.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
fs.writeFileSync(manifestPath, `${JSON.stringify({ ...manifest, version: rootPkg.version }, null, 2)}\n`);

const dependencies = Object.fromEntries(EXTERNAL.map(n => [n, installed(n)]));
fs.writeFileSync(path.join(out, 'package.json'), `${JSON.stringify({
  name: 'design-patterns-plugin-runtime', version: rootPkg.version, private: true, type: 'module', dependencies,
}, null, 2)}\n`);

fs.mkdirSync(path.join(out, 'data'), { recursive: true });
fs.copyFileSync(path.join(root, 'data', 'design-patterns.db'), path.join(out, 'data', 'design-patterns.db'));

const modelSrc = path.join(root, 'node_modules/@xenova/transformers/.cache/Xenova/all-MiniLM-L6-v2');
const modelDst = path.join(out, 'models/Xenova/all-MiniLM-L6-v2');
for (const f of ['config.json', 'tokenizer.json', 'tokenizer_config.json', 'onnx/model_quantized.onnx']) {
  fs.mkdirSync(path.dirname(path.join(modelDst, f)), { recursive: true });
  fs.copyFileSync(path.join(modelSrc, f), path.join(modelDst, f));
}

execFileSync('bun', ['install', '--lockfile-only', '--ignore-scripts'], { cwd: out, stdio: 'inherit' });

const size = dir => fs.readdirSync(dir, { withFileTypes: true, recursive: true })
  .filter(e => e.isFile()).reduce((n, e) => n + fs.statSync(path.join(e.parentPath, e.name)).size, 0);
console.log(`plugin/ ready: ${(size(out) / 1e6).toFixed(1)} MB (version ${rootPkg.version})`);
