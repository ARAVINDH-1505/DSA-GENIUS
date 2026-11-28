/**
 * Types for running student code.
 *
 * Python runs in the browser with Pyodide, and JavaScript runs in the browser directly.
 * Both run inside a Web Worker, so a slow or endless loop cannot freeze the page.
 * C and Java can only run on an optional code-run server (Judge0), which is off by default.
 */
import type { Language, Signature } from "@/content/lessonSchema";

export type RunLanguage = Language; // "c" | "java" | "python" | "js"

/** One small test case, prepared at build time. */
export type BrowserTestCase = {
  name: string;
  category: string;
  /** The raw arguments, used by the JavaScript runner. */
  input: unknown[];
  /** The same arguments in the driver text format, used by Python and the code-run server. */
  stdin: string;
  /** The expected answer in the driver text format. */
  expected: string;
};

/**
 * "function": call the student's function with each case's arguments.
 * "io": run the student's whole program with each case's input text and compare what it prints.
 */
export type TestSpec = { kind: "function"; signature: Signature; cases: BrowserTestCase[] } | { kind: "io"; cases: BrowserTestCase[] };

export type CaseResult = { name: string; category: string; passed: boolean; expected: string; got: string };

export type RunStatus = "ok" | "error" | "timeout" | "stopped";

export type RunResult = {
  status: RunStatus;
  /** Text the program printed. */
  stdout: string;
  /** Error text, such as a traceback or a compile error. */
  stderr: string;
  /** Milliseconds the run took (not counting the first Python download). */
  ms: number;
  /** Results per case, only when tests were run. */
  cases?: CaseResult[];
  /** True if the output was too long and was cut. */
  truncated?: boolean;
};

/** Time limits, in milliseconds. */
export const TIME_LIMIT_MS: Record<RunLanguage, number> = {
  python: 8000,
  js: 5000,
  c: 30000, // includes the network round trip to the code-run server
  java: 30000,
};

/** Output beyond this many characters is cut, so a print loop cannot fill the memory. */
export const MAX_OUTPUT_CHARS = 100_000;

/** Turns driver output lines into per-case results. */
export function compareLines(cases: BrowserTestCase[], lines: string[]): CaseResult[] {
  return cases.map((c, i) => {
    const got = (lines[i] ?? "(no answer)").trim();
    return { name: c.name, category: c.category, passed: got === c.expected, expected: c.expected, got };
  });
}
