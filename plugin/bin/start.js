// src/plugin/start.ts
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
var root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
var child = spawn(process.execPath, [path.join(root, "dist", "mcp-server.js")], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_PATH: path.join(root, "data", "design-patterns.db"),
    DATABASE_READONLY: "true",
    PATTERNS_MODEL_DIR: path.join(root, "models"),
    TRANSPORT_MODE: "stdio"
  }
});
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
