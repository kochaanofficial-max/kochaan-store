// Cleans temp Next.js config artifacts from the project root before a build.
//
// Hostinger's build host does not run our config directly. Before the build
// command starts, it copies our config to "<hash>.next.config.mjs" and writes a
// "next.config.mjs" wrapper that imports that copy, e.g.
//   import config from "./6b1b12f730916.next.config.mjs";
//
// So the hashed copy must stay. Old hashed files from earlier builds and the
// old ".compiled.js" wrapper are safe to delete, because the current wrapper
// never imports them. If the wrapper is ours (a plain config, no hashed
// import), nothing is kept and all stray config files are removed.
import { readFileSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

// Hashed copies: "<hash>.next.config(.ext)?".
const stale = /^[^.][^/]*\.next\.config(\.[a-z]+)?$/;

// Names the current wrapper imports. They must survive the cleanup.
const keep = new Set();
try {
  const wrapper = readFileSync(path.join(root, "next.config.mjs"), "utf8");
  for (const match of wrapper.matchAll(/["'`]\.\/([^"'`]+\.next\.config[^"'`]*)["'`]/g)) {
    keep.add(match[1]);
  }
} catch {
  // No wrapper: nothing to protect.
}

let removed = 0;
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const name = entry.name;
  if (name === "next.config.mjs" && !keep.has(name)) continue;
  if (keep.has(name)) continue;
  const isStale = stale.test(name) || name === "next.config.compiled.js";
  if (!isStale) continue;
  rmSync(path.join(root, name), { force: true });
  removed += 1;
  console.log(`[clean-stale-next-config] removed ${name}`);
}

if (removed === 0) console.log("[clean-stale-next-config] nothing to remove");
if (keep.size > 0) {
  console.log(`[clean-stale-next-config] kept ${[...keep].join(", ")}`);
}
