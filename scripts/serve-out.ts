/**
 * A tiny local web server for the built site in the "out" folder.
 * It behaves like a static host: "/learn/" serves "out/learn/index.html", and unknown paths get "404.html".
 *
 * Run: npm run preview   (after npm run build)
 * Then open http://localhost:4173 (if that port is busy, the next free port is used and printed).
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
  let p: string;
  try {
    p = decodeURIComponent(urlPath.split("?")[0]!.split("#")[0]!);
  } catch {
    return null; // a broken address like "/%E0%A4" gets the 404 page instead of crashing the server
  }
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length) || "/";
  const full = path.normalize(path.join(OUT, p));
  if (!full.startsWith(OUT)) return null; // block "../" tricks
  if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  const index = path.join(full, "index.html");
  if (fs.existsSync(index)) return index;
  if (fs.existsSync(`${full}.html`)) return `${full}.html`;
  return null;
}

const server = http.createServer((req, res) => {
  const file = resolveFile(req.url ?? "/");
  const target = file ?? path.join(OUT, "404.html");
  res.writeHead(file ? 200 : 404, { "Content-Type": TYPES[path.extname(target)] ?? "application/octet-stream" });
  fs.createReadStream(target)
    .on("error", () => res.end())
    .pipe(res);
});

/**
 * If the port is busy (for example, another preview is still running), try the next ones.
 * If you chose the port yourself with PORT=..., we do not change it: we stop with a clear message.
 */
const PORT_CHOSEN = process.env.PORT !== undefined;
const MAX_TRIES = 10;
let port = PORT;

server.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code !== "EADDRINUSE") throw err;
  if (PORT_CHOSEN || port >= PORT + MAX_TRIES - 1) {
    console.error(
      PORT_CHOSEN
        ? `Port ${port} is already in use. Stop the program using it, or choose another port with PORT.`
        : `Ports ${PORT} to ${port} are all in use. Stop an old preview, or choose a port with PORT.`,
    );
    process.exit(1);
  }
  console.log(`Port ${port} is already in use (maybe another preview is running). Trying ${port + 1}…`);
  port += 1;
  server.listen(port);
});

server.on("listening", () => console.log(`Serving ./out at http://localhost:${port}${BASE}/`));
server.listen(port);
