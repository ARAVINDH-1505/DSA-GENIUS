/**
 * Turns test values into the simple text format that every language driver reads,
 * and turns answers into the text format that every driver prints.
 *
 * Format (values are separated by spaces or new lines):
 *   int, long   ->  5
 *   bool        ->  true | false
 *   int[]       ->  n v1 v2 ... vn        (n is the count; "0" for an empty array)
 *   tree        ->  n t1 t2 ... tn        (level order; "N" means null)
 */
import type { ParamType, ReturnType } from "../../src/content/lessonSchema";

function isInt(v: unknown): v is number {
  return typeof v === "number" && Number.isSafeInteger(v);
}

export function encodeParam(type: ParamType, value: unknown): string {
  switch (type) {
    case "int":
    case "long":
      if (!isInt(value)) throw new Error(`Expected a whole number, got ${JSON.stringify(value)}`);
      if (type === "int" && (value < -2147483648 || value > 2147483647)) throw new Error(`${value} does not fit in an int`);
      return String(value);
    case "bool":
      if (typeof value !== "boolean") throw new Error(`Expected true or false, got ${JSON.stringify(value)}`);
      return value ? "true" : "false";
    case "int[]": {
      if (!Array.isArray(value) || !value.every(isInt)) throw new Error(`Expected an array of whole numbers`);
      for (const v of value) {
        if (v < -2147483648 || v > 2147483647) throw new Error(`${v} does not fit in an int`);
      }
      return [value.length, ...value].join(" ");
    }
    case "tree": {
      if (!Array.isArray(value) || !value.every((v) => v === null || isInt(v))) {
        throw new Error(`Expected a tree in level order (numbers and null)`);
      }
      return [value.length, ...value.map((v) => (v === null ? "N" : String(v)))].join(" ");
    }
  }
}

export function encodeReturn(type: ReturnType, value: unknown): string {
  switch (type) {
    case "int":
    case "long":
      if (!isInt(value)) throw new Error(`Expected a whole number answer, got ${JSON.stringify(value)}`);
      return String(value);
    case "bool":
      if (typeof value !== "boolean") throw new Error(`Expected a true/false answer`);
      return value ? "true" : "false";
    case "int[]":
      if (!Array.isArray(value) || !value.every(isInt)) throw new Error(`Expected an array answer`);
      return [value.length, ...value].join(" ");
  }
}

/** A small seeded random number generator (mulberry32), so generated tests are the same every run. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInt(rand: () => number, min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1));
}
