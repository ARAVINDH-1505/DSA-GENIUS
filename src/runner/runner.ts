"use client";
/**
 * Runs student code and returns the result.
 *
 * - Python: one Pyodide worker is kept after the first load (about 13 MB to download once).
 *   If a run takes too long, the worker is stopped and a new one is made next time.
 * - JavaScript: a new small worker for every run.
 * - C and Java: sent to a Judge0 server, only if the student turned it on in Settings.
 */
import { normaliseOutput, type Language } from "@/content/lessonSchema";
import { pythonDriver } from "@/lib/algo/drivers";
import { withBase } from "@/lib/basePath";
import { combineC, combineJava } from "./combine";
import { listLanguages, pickLanguage, runOnJudge0, type Judge0Config, type Judge0Language } from "./judge0";
import { MAX_OUTPUT_CHARS, TIME_LIMIT_MS, compareLines, type CaseResult, type RunResult, type TestSpec } from "./types";

export type RunRequest = { language: Language; code: string; stdin?: string; tests?: TestSpec };
export type RunHooks = { onOutput?: (stream: "stdout" | "stderr", text: string) => void; onStatus?: (text: string) => void };

// ---------- Collecting output safely ----------

function outputCollector(hooks: RunHooks) {
  let stdout = "";
  let stderr = "";
  let truncated = false;
  return {
    add(stream: "stdout" | "stderr", text: string) {
      if (stdout.length + stderr.length >= MAX_OUTPUT_CHARS) {
        truncated = true;
        return;
      }
      const room = MAX_OUTPUT_CHARS - stdout.length - stderr.length;
      const piece = text.slice(0, room);
      if (piece.length < text.length) truncated = true;
      if (stream === "stdout") stdout += piece;
      else stderr += piece;
      hooks.onOutput?.(stream, piece);
    },
    get: () => ({ stdout, stderr, truncated }),
  };
}

// ---------- Python ----------

let pyWorker: Worker | null = null;
let pyReady: Promise<Worker> | null = null;

function loadPython(hooks: RunHooks): Promise<Worker> {
  if (pyReady) return pyReady;
  hooks.onStatus?.("Loading Python for the first time. This is about 13 MB, so it can take a while on a slow connection.");
  pyReady = new Promise<Worker>((resolve, reject) => {
    const w = new Worker(withBase("/runner/python-worker.mjs"), { type: "module" });
    pyWorker = w;
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "loaded") {
        w.removeEventListener("message", onMsg);
        resolve(w);
      } else if (e.data?.type === "load-error") {
        w.removeEventListener("message", onMsg);
        stopPython();
        reject(new Error(`Python could not load: ${e.data.error}`));
      }
    };
    w.addEventListener("message", onMsg);
    w.addEventListener("error", () => {
      stopPython();
      reject(new Error("Python could not start in this browser."));
    });
    const indexURL = new URL(withBase("/vendor/pyodide/"), window.location.href).href;
    w.postMessage({ type: "load", indexURL });
  });
  return pyReady;
}

function stopPython() {
  pyWorker?.terminate();
  pyWorker = null;
  pyReady = null;
}

/** True once Python is downloaded and ready in this tab. */
export function isPythonReady(): boolean {
  return pyWorker !== null && pyReady !== null;
}

/** Sends one run to a worker and waits for "done", a time limit, or a stop request. */
function runInWorker(
  w: Worker,
  message: unknown,
  limitMs: number,
  hooks: RunHooks,
  signal: AbortSignal | undefined,
  onKill: () => void,
): Promise<{ result: RunResult; lines?: string[] }> {
  const out = outputCollector(hooks);
  const started = performance.now();
  return new Promise((resolve) => {
    let finished = false;
    const finish = (status: RunResult["status"], extraErr = "", lines?: string[]) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      w.removeEventListener("message", onMsg);
      signal?.removeEventListener("abort", onAbort);
      if (extraErr) out.add("stderr", extraErr);
      const o = out.get();
      resolve({ result: { status, stdout: o.stdout, stderr: o.stderr, truncated: o.truncated, ms: Math.round(performance.now() - started) }, lines });
    };
    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (d?.type === "stdout" || d?.type === "stderr") out.add(d.type, d.text);
      else if (d?.type === "done") finish(d.ok ? "ok" : "error", d.ok ? "" : d.error ?? "Unknown error", d.lines);
    };
    const onAbort = () => {
      onKill();
      finish("stopped", "You stopped the run.");
    };
    const timer = setTimeout(() => {
      onKill();
      finish("timeout", `The code ran for more than ${limitMs / 1000} seconds, so it was stopped. Check for a loop that never ends.`);
    }, limitMs);
    w.addEventListener("message", onMsg);
    signal?.addEventListener("abort", onAbort);
    w.postMessage(message);
  });
}

async function runPython(req: RunRequest, hooks: RunHooks, signal?: AbortSignal): Promise<RunResult> {
  let w: Worker;
  try {
    w = await loadPython(hooks);
  } catch (e) {
    return { status: "error", stdout: "", stderr: (e as Error).message, ms: 0 };
  }
  hooks.onStatus?.("Running…");
  if (req.tests?.kind === "function") {
    const inputText = `${req.tests.cases.length}\n${req.tests.cases.map((c) => c.stdin).join("\n")}\n`;
    const driver = pythonDriver(req.tests.signature, "/home/pyodide/work", { inputText, resultFile: "/home/pyodide/work/result.txt", catchErrors: true });
    const { result, lines } = await runInWorker(w, { type: "run", mode: "tests", code: req.code, driver }, TIME_LIMIT_MS.python, hooks, signal, stopPython);
    return lines ? { ...result, cases: compareLines(req.tests.cases, lines) } : result;
  }
  const { result } = await runInWorker(w, { type: "run", mode: "script", code: req.code, stdin: req.stdin ?? "" }, TIME_LIMIT_MS.python, hooks, signal, stopPython);
  return result;
}

// ---------- JavaScript ----------

async function runJs(req: RunRequest, hooks: RunHooks, signal?: AbortSignal): Promise<RunResult> {
  hooks.onStatus?.("Running…");
  const w = new Worker(withBase("/runner/js-worker.mjs"), { type: "module" });
  const message =
    req.tests?.kind === "function"
      ? { mode: "tests", code: req.code, signature: req.tests.signature, cases: req.tests.cases.map((c) => ({ input: c.input })) }
      : { mode: "script", code: req.code, stdin: req.stdin ?? "" };
  try {
    const { result, lines } = await runInWorker(w, message, TIME_LIMIT_MS.js, hooks, signal, () => w.terminate());
    return lines && req.tests ? { ...result, cases: compareLines(req.tests.cases, lines) } : result;
  } finally {
    w.terminate();
  }
}

// ---------- C and Java on a code-run server ----------

const languageCache = new Map<string, Judge0Language[]>();

async function runOnServer(req: RunRequest, cfg: Judge0Config, hooks: RunHooks, signal?: AbortSignal): Promise<RunResult> {
  const lang = req.language as "c" | "java";
  try {
    hooks.onStatus?.("Asking the code-run server which compilers it has…");
    let list = languageCache.get(cfg.url);
    if (!list) {
      list = await listLanguages(cfg);
      languageCache.set(cfg.url, list);
    }
    const picked = pickLanguage(list, lang);
    if (!picked) return { status: "error", stdout: "", stderr: `The code-run server has no ${lang === "c" ? "C (GCC)" : "Java (OpenJDK)"} compiler.`, ms: 0 };

    const fnTests = req.tests?.kind === "function" ? req.tests : null;
    const source = fnTests
      ? lang === "c"
        ? combineC(req.code, fnTests.signature)
        : combineJava(req.code, fnTests.signature)
      : lang === "java"
        ? javaAsMain(req.code)
        : req.code;
    const stdin = fnTests ? `${fnTests.cases.length}\n${fnTests.cases.map((c) => c.stdin).join("\n")}\n` : req.stdin ?? "";
    hooks.onStatus?.(`Sending your code to the code-run server (${picked.name})…`);
    const result = await runOnJudge0(cfg, picked.id, source, stdin, { signal, timeoutMs: TIME_LIMIT_MS[lang] });
    if (fnTests && result.status === "ok") {
      return { ...result, stdout: "", cases: compareLines(fnTests.cases, result.stdout.replace(/\n$/, "").split("\n")) };
    }
    return result;
  } catch (e) {
    if (signal?.aborted) return { status: "stopped", stdout: "", stderr: "You stopped the run.", ms: 0 };
    return { status: "error", stdout: "", stderr: (e as Error).message, ms: 0 };
  }
}

/**
 * A code-run server runs Java from a class named Main. A whole program written with
 * "public class Solution" is renamed, so the same code works here and in the site's tests.
 */
export function javaAsMain(code: string): string {
  if (/\bpublic\s+class\s+Main\b/.test(code)) return code;
  return code.replace(/\bpublic\s+(final\s+)?class\s+Solution\b/, "public class Main");
}

// ---------- Whole programs ("io"): run once per test case ----------

type Judge0Setting = (Judge0Config & { enabled: boolean }) | null;

async function runIoTests(
  req: RunRequest,
  tests: Extract<TestSpec, { kind: "io" }>,
  judge0: Judge0Setting,
  hooks: RunHooks,
  signal?: AbortSignal,
): Promise<RunResult> {
  const cases: CaseResult[] = [];
  let ms = 0;
  let stderr = "";
  let status: RunResult["status"] = "ok";
  for (let i = 0; i < tests.cases.length; i++) {
    const c = tests.cases[i]!;
    hooks.onStatus?.(`Running test ${i + 1} of ${tests.cases.length}…`);
    const r = await runCode({ language: req.language, code: req.code, stdin: c.stdin }, judge0, { onStatus: hooks.onStatus }, signal);
    ms += r.ms;
    const got = r.status === "ok" ? normaliseOutput(r.stdout) : `(${r.status === "timeout" ? "time limit" : r.status})`;
    cases.push({ name: c.name, category: c.category, passed: r.status === "ok" && got === c.expected, expected: c.expected, got });
    if (r.status !== "ok") {
      // Show the first error and stop: the same error would usually repeat in every test.
      stderr = r.stderr;
      status = r.status;
      for (const rest of tests.cases.slice(i + 1)) {
        cases.push({ name: rest.name, category: rest.category, passed: false, expected: rest.expected, got: "(not run)" });
      }
      break;
    }
  }
  return { status, stdout: "", stderr, ms, cases };
}

// ---------- Entry point ----------

export async function runCode(req: RunRequest, judge0: Judge0Setting, hooks: RunHooks = {}, signal?: AbortSignal): Promise<RunResult> {
  if (req.tests?.kind === "io") return runIoTests(req, req.tests, judge0, hooks, signal);
  switch (req.language) {
    case "python":
      return runPython(req, hooks, signal);
    case "js":
      return runJs(req, hooks, signal);
    case "c":
    case "java":
      if (!judge0?.enabled || !judge0.url) {
        return {
          status: "error",
          stdout: "",
          stderr: "C and Java cannot run inside the browser. To run them, turn on a code-run server on the Settings page.",
          ms: 0,
        };
      }
      return runOnServer(req, judge0, hooks, signal);
  }
}
