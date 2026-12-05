// NIRVANA_HOME names the folder that holds .nirvana (project-root.js
// globalStoreDir). The embedder backend file written by `nrv embeddings
// enable` must be read from <NIRVANA_HOME>/.nirvana, the same place the
// writer and every other store reader use.
import { test, expect } from "bun:test";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const LIB = join(import.meta.dir, "..", "lib", "embedder.ts");

test("requestedBackend reads <NIRVANA_HOME>/.nirvana/embedder-backend.txt", () => {
  const home = mkdtempSync(join(tmpdir(), "nrv-home-"));
  try {
    mkdirSync(join(home, ".nirvana"), { recursive: true });
    writeFileSync(join(home, ".nirvana", "embedder-backend.txt"), "transformers\n");
    writeFileSync(join(home, "embedder-backend.txt"), "wrong-level\n");
    const env = { ...process.env, NIRVANA_HOME: home } as Record<string, string>;
    delete env.NIRVANA_EMBEDDER;
    const r = spawnSync(process.execPath, ["-e", `const m = await import(${JSON.stringify(LIB)}); console.log(m.requestedBackend());`], { env, encoding: "utf8" });
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe("transformers");
  } finally { rmSync(home, { recursive: true, force: true }); }
});
