/**
 * Copies Pyodide (Python in the browser) and the Monaco code editor from node_modules into
 * public/vendor/, so the site serves them itself. No outside CDN is needed, and the versions
 * always match package.json.
 *
 * The copies are not stored in git (see .gitignore). This runs before "next dev" and "next build".
 * Run: npm run vendor
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const NM = path.join(ROOT, "node_modules");
const OUT = path.join(ROOT, "public", "vendor");

/** Only the Pyodide files needed to run plain Python (no extra packages). */
const PYODIDE_FILES = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

function copyFile(from: string, to: string) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

function copyDir(from: string, to: string): number {
  let n = 0;
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) n += copyDir(a, b);
    else {
      copyFile(a, b);
      n++;
    }
  }
  return n;
}

function version(pkg: string): string {
  return (JSON.parse(fs.readFileSync(path.join(NM, pkg, "package.json"), "utf8")) as { version: string }).version;
}

/** Skips work if this version was already copied. */
function upToDate(dir: string, v: string): boolean {
  const stamp = path.join(dir, ".version");
  return fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === v;
}

// Pyodide
const pyOut = path.join(OUT, "pyodide");
const pyVersion = version("pyodide");
if (!upToDate(pyOut, pyVersion)) {
  fs.rmSync(pyOut, { recursive: true, force: true });
  let bytes = 0;
  for (const f of PYODIDE_FILES) {
    const src = path.join(NM, "pyodide", f);
    if (!fs.existsSync(src)) throw new Error(`Pyodide file missing: ${f}. Run "npm install".`);
    copyFile(src, path.join(pyOut, f));
    bytes += fs.statSync(src).size;
  }
  fs.writeFileSync(path.join(pyOut, ".version"), pyVersion);
  console.log(`Copied Pyodide ${pyVersion}: ${PYODIDE_FILES.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB.`);
} else {
  console.log(`Pyodide ${pyVersion} already copied.`);
}

// Monaco (the "min" build with its AMD loader, which @monaco-editor/react uses)
const monOut = path.join(OUT, "monaco");
const monVersion = version("monaco-editor");
if (!upToDate(monOut, monVersion)) {
  fs.rmSync(monOut, { recursive: true, force: true });
  const n = copyDir(path.join(NM, "monaco-editor", "min", "vs"), path.join(monOut, "vs"));
  fs.writeFileSync(path.join(monOut, ".version"), monVersion);
  console.log(`Copied Monaco ${monVersion}: ${n} files.`);
} else {
  console.log(`Monaco ${monVersion} already copied.`);
}
