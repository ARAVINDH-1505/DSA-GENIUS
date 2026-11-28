/**
 * A tiny local web server for the built site in the "out" folder.
 * It behaves like a static host: "/learn/" serves "out/learn/index.html", and unknown paths get "404.html".
 *
 * Run: npm run preview   (after npm run build)
 * Then open http://localhost:4173
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "..", "out");
const PORT = Number(process.env.PORT ?? 4173);
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".zip": "application/zip",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

if (!fs.existsSync(OUT)) {
  console.error('The "out" folder does not exist. Run "npm run build" first.');
  process.exit(1);
}

function resolveFile(urlPath: string): string | null {
  let p = decodeURIComponent(urlPath.split("?")[0]!.split("#")[0]!);
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || "/";
  const full = path.normalize(path.join(OUT, p));
  if (!full.startsWith(OUT)) return null; // block "../" tricks
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  const index = path.join(full, "index.html");
  if (fs.existsSync(index)) return index;
  if (fs.existsSync(`${full}.html`)) return `${full}.html`;
  return null;
}

http
  .createServer((req, res) => {
    const file = resolveFile(req.url ?? "/");
    const target = file ?? path.join(OUT, "404.html");
    res.writeHead(file ? 200 : 404, { "Content-Type": TYPES[path.extname(target)] ?? "application/octet-stream" });
    fs.createReadStream(target).pipe(res);
  })
  .listen(PORT, () => console.log(`Serving ./out at http://localhost:${PORT}${BASE}/`));
