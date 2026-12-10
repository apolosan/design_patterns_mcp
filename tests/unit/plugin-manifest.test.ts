import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { CANONICAL_TOOL_NAMES } from '../../src/mcp/canonical-tools.js';

/** Traces: plan B3/B4 — plugin, marketplace and package.json must not diverge; skills only cite tools that exist. */
const root = path.resolve(__dirname, '../..');
const json = <T>(rel: string): T => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as T;

const rootPkg = json<{ version: string }>('package.json');
const manifest = json<{ name: string; version: string }>('plugin/.claude-plugin/plugin.json');
const runtimePkg = json<{ version: string; dependencies: Record<string, string> }>('plugin/package.json');
const marketplace = json<{ plugins: { name: string; source: string }[] }>('.claude-plugin/marketplace.json');
const mcp = json<{ mcpServers: Record<string, { command: string; args: string[] }> }>('plugin/.mcp.json');

describe('Claude Code plugin', () => {
  it('plugin.json and plugin/package.json follow the package.json version (run bun scripts/build-plugin.mjs)', () => {
    expect(manifest.version).toBe(rootPkg.version);
    expect(runtimePkg.version).toBe(rootPkg.version);
  });

  it('the marketplace points to a folder containing the plugin of the same name', () => {
    const entry = marketplace.plugins[0];
    expect(entry?.name).toBe(manifest.name);
    expect(fs.existsSync(path.join(root, entry?.source ?? '', '.claude-plugin/plugin.json'))).toBe(true);
  });

  it('the plugin MCP server starts the bundled launcher, which exists', () => {
    const server = mcp.mcpServers['design-patterns'];
    expect(server?.command).toBe('node');
    const launcher = (server?.args[0] ?? '').replace('${CLAUDE_PLUGIN_ROOT}', path.join(root, 'plugin'));
    expect(fs.existsSync(launcher)).toBe(true);
    expect(fs.existsSync(path.join(root, 'plugin/dist/mcp-server.js'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'plugin/data/design-patterns.db'))).toBe(true);
  });

  it('runtime dependencies have exact versions (Claude Code requires a reproducible lockfile)', () => {
    for (const [name, version] of Object.entries(runtimePkg.dependencies)) {
      expect(version, name).toMatch(/^\d+\.\d+\.\d+$/);
    }
  });

  it('each skill has a name and description and only cites tools the server exposes', () => {
    const skillsDir = path.join(root, 'plugin/skills');
    const skills = fs.readdirSync(skillsDir);
    expect(skills.length).toBeGreaterThan(0);
    for (const skill of skills) {
      const text = fs.readFileSync(path.join(skillsDir, skill, 'SKILL.md'), 'utf8');
      expect(text, skill).toMatch(/^---\nname: .+\ndescription: .+/);
      const cited = [...text.matchAll(/`([a-z]+_[a-z_]+)`/g)].map(m => m[1] ?? '');
      for (const tool of cited.filter(t => !['pattern_id'].includes(t))) {
        expect(CANONICAL_TOOL_NAMES as readonly string[], `${skill} cita ${tool}`).toContain(tool);
      }
    }
  });
});
