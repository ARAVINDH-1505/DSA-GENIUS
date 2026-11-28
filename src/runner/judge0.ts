/**
 * Optional adapter for a Judge0 CE code-run server, used for C and Java. Off by default.
 *
 * What we know from the official Judge0 docs (checked 2026-11-28):
 * - Create a run with POST /submissions, then read the result with GET /submissions/{token}.
 * - base64_encoded=true lets any text (including non-English letters) travel safely.
 * - The docs advise against wait=true, so we ask for the result again every second instead.
 * - GET /languages lists the languages with their ids. Ids are not promised to stay the same,
 *   so we pick C and Java by name at run time.
 * - A server may need a key header (for example X-Auth-Token). The student sets it if needed.
 * The public docs do not state rate limits, CORS rules, or terms for the public server,
 * so the site does not claim any.
 */
import type { RunResult } from "./types";

export type Judge0Config = { url: string; authHeader: string; authValue: string };
export type Judge0Language = { id: number; name: string };

/** Base64 for any Unicode text. */
export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function fromBase64(b64: string | null | undefined): string {
  if (!b64) return "";
  const bin = atob(b64.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

function baseUrl(cfg: Judge0Config): string {
  return cfg.url.trim().replace(/\/+$/, "");
}

/** Only https addresses are allowed, except for a server on this computer. */
export function checkUrl(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return "This is not a full web address. It should start with https://";
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  if (u.protocol !== "https:" && !(local && u.protocol === "http:")) return "Use an https:// address (http:// is allowed only for localhost).";
  return null;
}

function headers(cfg: Judge0Config): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (cfg.authHeader.trim() && cfg.authValue) h[cfg.authHeader.trim()] = cfg.authValue;
  return h;
}

/** A plain-English message for a failed request. */
export function explainFailure(status: number | null): string {
  if (status === null) {
    return "The code-run server could not be reached. It may be down, it may not accept requests from websites (CORS), or your connection may be offline.";
  }
  if (status === 401 || status === 403) return "The code-run server refused the request. It may need a key. Check the key settings on the Settings page.";
  if (status === 429) return "The code-run server says too many requests were sent. Wait a little and try again.";
  if (status >= 500) return `The code-run server had a problem (error ${status}). Try again later.`;
  return `The code-run server returned error ${status}.`;
}

async function request(fetchFn: typeof fetch, url: string, init: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetchFn(url, init);
  } catch {
    throw new Error(explainFailure(null));
  }
  if (!res.ok) throw new Error(explainFailure(res.status));
  return res;
}

export async function listLanguages(cfg: Judge0Config, fetchFn: typeof fetch = fetch): Promise<Judge0Language[]> {
  const res = await request(fetchFn, `${baseUrl(cfg)}/languages`, { headers: headers(cfg) });
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) throw new Error("The server's language list has an unexpected shape.");
  return data.filter((x): x is Judge0Language => typeof x?.id === "number" && typeof x?.name === "string");
}

/** Version numbers inside a name, for example "C (GCC 9.2.0)" -> [9, 2, 0]. */
function versionOf(name: string): number[] {
  const m = name.match(/(\d+(?:\.\d+)*)/);
  return m ? m[1]!.split(".").map(Number) : [];
}

function newer(a: number[], b: number[]): boolean {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x > y;
  }
  return false;
}

/** Picks the newest GCC C compiler, or the newest OpenJDK Java. */
export function pickLanguage(list: Judge0Language[], lang: "c" | "java"): Judge0Language | null {
  const match = lang === "c" ? /^C \(GCC/i : /^Java \(OpenJDK/i;
  let best: Judge0Language | null = null;
  for (const l of list) {
    if (!match.test(l.name)) continue;
    if (!best || newer(versionOf(l.name), versionOf(best.name))) best = l;
  }
  return best;
}

type Submission = {
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  status?: { id: number; description: string };
  time?: string | null;
};

/** Status ids 1 and 2 mean "In Queue" and "Processing". */
const PENDING = new Set([1, 2]);

export async function runOnJudge0(
  cfg: Judge0Config,
  languageId: number,
  source: string,
  stdin: string,
  opts: { signal?: AbortSignal; timeoutMs: number; fetchFn?: typeof fetch; pollMs?: number },
): Promise<RunResult> {
  const fetchFn = opts.fetchFn ?? fetch;
  const started = Date.now();
  const base = baseUrl(cfg);
  const create = await request(fetchFn, `${base}/submissions?base64_encoded=true&wait=false`, {
    method: "POST",
    headers: headers(cfg),
    body: JSON.stringify({ source_code: toBase64(source), language_id: languageId, stdin: toBase64(stdin) }),
    signal: opts.signal,
  });
  const { token } = (await create.json()) as { token?: string };
  if (!token) throw new Error("The code-run server did not return a run id.");

  const fields = "stdout,stderr,compile_output,message,status,time";
  for (;;) {
    if (opts.signal?.aborted) return { status: "stopped", stdout: "", stderr: "", ms: Date.now() - started };
    if (Date.now() - started > opts.timeoutMs) {
      return { status: "timeout", stdout: "", stderr: "The code-run server did not finish in time.", ms: Date.now() - started };
    }
    await new Promise((r) => setTimeout(r, opts.pollMs ?? 1000));
    const res = await request(fetchFn, `${base}/submissions/${encodeURIComponent(token)}?base64_encoded=true&fields=${fields}`, {
      headers: headers(cfg),
      signal: opts.signal,
    });
    const sub = (await res.json()) as Submission;
    if (sub.status && PENDING.has(sub.status.id)) continue;

    const stdout = fromBase64(sub.stdout);
    const errParts = [fromBase64(sub.compile_output), fromBase64(sub.stderr), fromBase64(sub.message)].filter((t) => t.trim() !== "");
    const statusId = sub.status?.id ?? 0;
    // Status 3 is "Accepted" (stated in the docs). We treat 5 as "Time Limit Exceeded".
    // In every other case we show the server's own status description, so nothing is guessed.
    const status = statusId === 3 ? "ok" : statusId === 5 ? "timeout" : "error";
    const head = statusId === 3 ? [] : [`Server status: ${sub.status?.description ?? "unknown"}`];
    return { status, stdout, stderr: [...head, ...errParts].join("\n"), ms: Date.now() - started };
  }
}
