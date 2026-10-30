/**
 * Windows compatibility patch for @opennextjs/aws's file tracer.
 *
 * copyTracedFiles re-creates every symlink it finds in Next's traced output
 * with `fs.symlinkSync(target, dest)` and no link type. Creating a plain
 * symlink on Windows needs the SeCreateSymbolicLink privilege, so the Workers
 * build dies with `EPERM: operation not permitted, symlink … @prisma/client`
 * on machines without Developer Mode. A directory junction needs no
 * privilege and resolves exactly the same way, so this rewrites that one
 * call to fall back junction -> copy on Windows only. POSIX behaviour is
 * unchanged (the first symlinkSync call still runs first, as upstream does).
 *
 * Idempotent: safe to run from postinstall after every `npm install`.
 * Upstream fix welcome; drop this script if @opennextjs/aws starts passing
 * a link type (or catching EPERM) itself.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TARGET = fileURLToPath(
  new URL(
    "../node_modules/@opennextjs/aws/dist/build/copyTracedFiles.js",
    import.meta.url,
  ),
);

if (!existsSync(TARGET)) {
  // dependency not installed (e.g. production install) — nothing to patch
  process.exit(0);
}

const source = readFileSync(TARGET, "utf8");

if (source.includes("windowsSafeLink")) {
  process.exit(0); // already patched
}

const NEEDLE = "symlinkSync(symlink, to);";
if (!source.includes(NEEDLE)) {
  console.warn(
    "patch-opennext-windows: upstream layout changed; review copyTracedFiles.js manually.",
  );
  process.exit(0);
}

const HELPER = `
/** Windows fallback for upstream's untyped symlinkSync: junction (no
 * privilege required) for directories, plain copy for anything else. */
function windowsSafeLink(from, linkTarget, dest) {
    try {
        symlinkSync(linkTarget, dest);
    }
    catch (err) {
        if (process.platform !== "win32") throw err;
        const resolved = path.resolve(path.dirname(from), linkTarget);
        try {
            symlinkSync(resolved, dest, "junction");
        }
        catch {
            cpSync(resolved, dest, { recursive: true, force: true });
        }
    }
}
`;

const patched = source
  .replace(NEEDLE, "windowsSafeLink(from, symlink, to);")
  .concat("\n", HELPER);

writeFileSync(TARGET, patched, "utf8");
console.log("patched @opennextjs/aws copyTracedFiles for Windows symlinks");
