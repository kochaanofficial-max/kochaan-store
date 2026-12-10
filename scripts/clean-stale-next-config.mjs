// Removes temp Next.js config artifacts from the project root before a build.
// Some build hosts leave files like "6b1b08c7f34f1.next.config.ts" behind in a
// reused workspace. Next.js then tries to load them and fails with a malformed
// path error, so the whole build stops. next.config.mjs stays the only config.
import { readdirSync, rmSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const stale = /^[^.][^/]*\.next\.config\.(ts|mts|cts|js|mjs|cjs)$/;

let removed = 0;
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (!entry.isFile() || entry.name === "next.config.mjs") continue;
  const isStale = stale.test(entry.name) || entry.name === "next.config.compiled.js";
  if (!isStale) continue;
  rmSync(path.join(root, entry.name), { force: true });
  removed += 1;
  console.log(`[clean-stale-next-config] removed ${entry.name}`);
}

if (removed === 0) console.log("[clean-stale-next-config] nothing to remove");
