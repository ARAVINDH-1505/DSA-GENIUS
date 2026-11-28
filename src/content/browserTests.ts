/**
 * Prepares the small test cases of a program for running in the browser.
 * Large generated cases are left out: they run only in the site's own checks (npm run check).
 * Server only (reads files at build time).
 */
import fs from "node:fs";
import { normaliseOutput, testFileSchema, type Program } from "./lessonSchema";
import { programTestsFile } from "./lessons";
import { encodeParam, encodeReturn } from "@/lib/algo/codec";
import type { BrowserTestCase, TestSpec } from "@/runner/types";

/** Small cases only: inputs written in tests.json, with fewer than this many values in total. */
const MAX_VALUES = 2000;

function size(v: unknown): number {
  return Array.isArray(v) ? v.reduce<number>((n, x) => n + size(x), 0) : 1;
}

export function browserTests(baseDir: string, program: Program): TestSpec {
  const tests = testFileSchema.parse(JSON.parse(fs.readFileSync(programTestsFile(baseDir, program), "utf8")));
  const small = tests.cases.filter((c) => c.input !== undefined && c.expected !== undefined && size(c.input) <= MAX_VALUES);
  if (program.kind === "io") {
    return {
      kind: "io",
      cases: small.map((c) => ({
        name: c.name,
        category: c.category,
        input: c.input!,
        stdin: String(c.input![0]),
        expected: normaliseOutput(String(c.expected)),
      })),
    };
  }
  const sig = program.signature!;
  const cases: BrowserTestCase[] = tests.cases
    .filter((c) => c.input !== undefined && c.expected !== undefined && size(c.input) <= MAX_VALUES)
    .map((c) => ({
      name: c.name,
      category: c.category,
      input: c.input!,
      stdin: sig.params.map((p, i) => encodeParam(p.type, c.input![i])).join("\n"),
      expected: encodeReturn(sig.returns, c.expected),
    }));
  return { kind: "function", signature: sig, cases };
}
