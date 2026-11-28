/**
 * Checks that every animation tells the truth:
 * - each tracer gives the same answer as the tested solutions, on every small test case;
 * - every step uses a known code point and has a caption and a "what changed" note;
 * - the operation counter never goes down.
 */
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { loadAllLessons, programTestsFile } from "@/content/lessons";
import { normaliseOutput, testFileSchema } from "@/content/lessonSchema";
import { record } from "@/visualiser/core/recorder";
import { TRACERS } from "@/visualiser/registry";

const lessons = loadAllLessons();

/** Turns a test input into the text a student would type. Returns null if it is too big for the picture. */
function toInputText(view: "array" | "tree", input: unknown[]): string | null {
  const first = input[0];
  // A whole program's input is already text. A single number is typed as itself.
  if (typeof first === "string") return first;
  if (typeof first === "number") return input.length === 1 && first >= 0 && first <= 1000000 ? String(first) : null;
  if (!Array.isArray(first)) return null;
  // A list plus one number is typed as "1, 2, 3; 5".
  if (view === "array" && input.length === 2 && typeof input[1] === "number") {
    if (first.length > 20 || first.some((v) => typeof v !== "number" || Math.abs(v) > 999) || Math.abs(input[1]) > 999) return null;
    return `${first.join(", ")}; ${input[1]}`;
  }
  if (view === "array") {
    if (first.length > 20 || first.some((v) => typeof v !== "number" || Math.abs(v) > 999)) return null;
    return first.join(", ");
  }
  const real = first.filter((v) => v !== null);
  if (real.length > 15 || real.some((v) => typeof v !== "number" || Math.abs(v) > 999)) return null;
  return JSON.stringify(first);
}

describe("tracers agree with the tested solutions", () => {
  for (const entry of lessons) {
    const items = [
      ...entry.lesson.visualisers.map((v) => ({ tracer: v.tracer, program: v.program })),
      ...(entry.lesson.compare ? [entry.lesson.compare.brute, entry.lesson.compare.optimal] : []),
    ];
    for (const item of items) {
      it(`${entry.lesson.id}: tracer "${item.tracer}" matches program "${item.program}"`, () => {
        const def = TRACERS[item.tracer];
        expect(def, `tracer ${item.tracer} is not in the registry`).toBeDefined();
        const program = entry.lesson.programs.find((p) => p.id === item.program)!;
        const tests = testFileSchema.parse(JSON.parse(fs.readFileSync(programTestsFile(entry.dir, program), "utf8")));
        let checked = 0;
        for (const c of tests.cases) {
          if (!c.input || c.expected === undefined) continue;
          const text = toInputText(def!.view, c.input);
          // Skip cases that are bigger than this animation allows (its own input limits).
          if (text === null || !def!.parse(text).ok) continue;
          const r = record(def!, text);
          expect(r.ok, `case "${c.name}"`).toBe(true);
          if (!r.ok) continue;
          expect(r.truncated).toBe(false);
          if (program.kind === "io") expect(normaliseOutput(String(r.result)), `case "${c.name}"`).toBe(normaliseOutput(String(c.expected)));
          else expect(r.result, `case "${c.name}"`).toEqual(c.expected);
          checked++;
        }
        expect(checked, "at least 3 small cases should be checked").toBeGreaterThanOrEqual(3);
      });
    }
  }
});

describe("every step is well formed", () => {
  for (const def of Object.values(TRACERS)) {
    for (const sample of def.samples) {
      it(`${def.id} on sample "${sample.label}"`, () => {
        const r = record(def, sample.input);
        expect(r.ok).toBe(true);
        if (!r.ok) return;
        let lastOps = 0;
        for (const step of r.steps) {
          expect(def.points).toContain(step.point);
          expect(step.caption.trim().length).toBeGreaterThan(5);
          expect(step.changed.trim().length).toBeGreaterThan(3);
          expect(step.scene.kind).toBe(def.view);
          expect(step.ops).toBeGreaterThanOrEqual(lastOps);
          lastOps = step.ops;
        }
      });
    }
  }
});

describe("bad input gives a plain-English error", () => {
  it("array tracers reject words and huge lists", () => {
    const def = TRACERS.kadane!;
    const bad = record(def, "1, two, 3");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toMatch(/Item 2/);
    expect(record(def, Array.from({ length: 21 }, () => "1").join(",")).ok).toBe(false);
  });

  it("tree tracers reject a null root and too many nodes", () => {
    const def = TRACERS.preorder!;
    expect(record(def, "[null, 1]").ok).toBe(false);
    expect(record(def, JSON.stringify(Array.from({ length: 16 }, (_, i) => i))).ok).toBe(false);
  });
});
