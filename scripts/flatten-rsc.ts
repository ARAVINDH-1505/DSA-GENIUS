/**
 * Runs after "next build".
 *
 * Why: Next.js 16 static export writes page data files in folders, for example
 *   out/roadmap/__next.roadmap/__PAGE__.txt
 * but the browser asks for a flat file name when it prefetches a page:
 *   out/roadmap/__next.roadmap.__PAGE__.txt
 * A static host returns 404 for the flat name, so fast page changes stop working.
 *
 * Fix: for every "__next.*" folder, copy each file inside it to the flat name next to the folder.
 * The original files are kept. This works on every static host with no special server rules.
 *
 * Run: tsx scripts/flatten-rsc.ts   (part of "npm run build")
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "..", "out");

function* walkFiles(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walkFiles(full);
    else yield full;
  }
}

function* findSegmentDirs(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) yield full;
    else yield* findSegmentDirs(full);
  }
}

if (!fs.existsSync(OUT)) {
  console.error('The "out" folder does not exist. Run "next build" first.');
  process.exit(1);
}

let copied = 0;
for (const segDir of findSegmentDirs(OUT)) {
  const parent = path.dirname(segDir);
  const base = path.basename(segDir);
  for (const file of walkFiles(segDir)) {
    const rel = path.relative(segDir, file).split(path.sep).join(".");
    const flat = path.join(parent, `${base}.${rel}`);
    if (!fs.existsSync(flat)) {
      fs.copyFileSync(file, flat);
      copied++;
    }
  }
}
console.log(`Flattened ${copied} page data file(s) for static hosting.`);
