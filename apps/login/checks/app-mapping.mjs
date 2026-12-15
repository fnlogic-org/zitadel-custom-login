#!/usr/bin/env node
// Fails the build when a clientId listed in src/themes/apps.ts is missing from the compiled server
// output, which is what a stale build cache leaves behind: the image would map an old client id.
//
// Usage: node checks/app-mapping.mjs [path/to/compiled/output] [path/to/apps.ts]

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.argv[2] ?? join(here, "..", ".next", "standalone");
const appsPath = process.argv[3] ?? join(here, "..", "src", "themes", "apps.ts");

const clientIds = [...readFileSync(appsPath, "utf8").matchAll(/^\s*clientId:\s*"([^"]+)"/gm)].map((m) => m[1]);
if (clientIds.length === 0) {
  console.error(`app-mapping: no clientId found in ${appsPath}`);
  process.exit(1);
}

const missing = new Set(clientIds);
const pending = [outputDir];
while (pending.length > 0 && missing.size > 0) {
  const dir = pending.pop();
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules") pending.push(full);
    } else if (/\.(js|mjs|cjs|json)$/.test(entry.name)) {
      const text = readFileSync(full, "utf8");
      for (const id of missing) if (text.includes(id)) missing.delete(id);
    }
  }
}

if (missing.size > 0) {
  console.error(`app-mapping: client ids from apps.ts are missing from the build output: ${[...missing].join(", ")}`);
  process.exit(1);
}
console.log(`app-mapping: ${clientIds.length} client id(s) found in the build output`);