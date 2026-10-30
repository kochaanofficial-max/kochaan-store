/**
 * Post-build fixups for .next/standalone before OpenNext bundles it.
 *
 * pg-cloudflare ships conditional exports:
 *   workerd -> ./dist/index.js   (Cloudflare's TCP socket wrapper)
 *   default -> ./dist/empty.js
 * Next's file tracer resolves packages with Node's conditions, so only
 * dist/empty.js lands in .next/standalone. OpenNext's esbuild bundles the
 * server for workerd, resolves the `workerd` condition and dies with
 * `Could not resolve "pg-cloudflare"`. pg needs the real socket implementation
 * at runtime in workerd too (pg/lib/stream.js picks the Cloudflare path there).
 *
 * This merges any missing package files into .next/standalone after every
 * `next build`. No-op when the package or standalone output is absent, so it
 * is safe for plain local builds. Run automatically from the build script.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

// Packages whose per-runtime export conditions differ from Node's.
const CONDITIONAL_PACKAGES = ["pg-cloudflare"];

const ROOT = process.cwd();
const SRC_ROOT = path.join(ROOT, "node_modules");
const DEST_ROOT = path.join(ROOT, ".next", "standalone", "node_modules");

function mergeMissing(srcDir, destDir) {
  for (const entry of readdirSync(srcDir)) {
    const src = path.join(srcDir, entry);
    const dest = path.join(destDir, entry);
    if (statSync(src).isDirectory()) {
      if (!existsSync(dest)) {
        mkdirSync(dest, { recursive: true });
      }
      mergeMissing(src, dest);
    } else if (!existsSync(dest)) {
      mkdirSync(path.dirname(dest), { recursive: true });
      copyFileSync(src, dest);
    }
  }
}

if (!existsSync(DEST_ROOT)) {
  console.log("standalone-fixups: no .next/standalone output, skipping");
  process.exit(0);
}

for (const pkg of CONDITIONAL_PACKAGES) {
  const src = path.join(SRC_ROOT, pkg);
  const dest = path.join(DEST_ROOT, pkg);
  if (!existsSync(src)) {
    console.warn(`standalone-fixups: ${pkg} not installed, skipping`);
    continue;
  }
  if (!existsSync(dest)) {
    mergeMissing(src, dest);
    console.log(`standalone-fixups: copied ${pkg} into .next/standalone`);
    continue;
  }
  mergeMissing(src, dest);
  console.log(`standalone-fixups: merged missing files of ${pkg} into .next/standalone`);
}
