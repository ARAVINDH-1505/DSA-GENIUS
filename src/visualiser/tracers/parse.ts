/** Input parsers shared by tracers. Every error message is plain English. */
import { parseLevelOrder, type LevelOrder } from "@/lib/algo/tree";
import type { ParseResult } from "../core/types";

export type ArrayLimits = { maxItems: number; min: number; max: number; allowEmpty: boolean };

/** Parses "5, 3, 8" or "[5 3 8]" into numbers. */
export function parseIntArray(text: string, limits: ArrayLimits): ParseResult<number[]> {
  const inner = text.trim().replace(/^\[/, "").replace(/\]$/, "").trim();
  if (inner === "") {
    return limits.allowEmpty ? { ok: true, value: [] } : { ok: false, error: "Please type at least one number." };
  }
  const parts = inner.split(/[\s,]+/).filter((p) => p.length > 0);
  if (parts.length > limits.maxItems) {
    return { ok: false, error: `Please use at most ${limits.maxItems} numbers, so the picture stays easy to read.` };
  }
  const values: number[] = [];
  for (let k = 0; k < parts.length; k++) {
    const p = parts[k]!;
    if (!/^-?\d+$/.test(p)) return { ok: false, error: `Item ${k + 1} ("${p}") is not a whole number.` };
    const v = Number(p);
    if (v < limits.min || v > limits.max) {
      return { ok: false, error: `Item ${k + 1} (${v}) is too big. Use numbers from ${limits.min} to ${limits.max}.` };
    }
    values.push(v);
  }
  return { ok: true, value: values };
}

export type TreeLimits = { maxNodes: number; min: number; max: number };

/** Parses a tree in level order and checks the size limits. */
export function parseTree(text: string, limits: TreeLimits): ParseResult<LevelOrder> {
  const r = parseLevelOrder(text);
  if (!r.ok) return r;
  const real = r.value.filter((v) => v !== null) as number[];
  if (real.length > limits.maxNodes) {
    return { ok: false, error: `Please use at most ${limits.maxNodes} nodes, so the picture stays easy to read.` };
  }
  const bad = real.find((v) => v < limits.min || v > limits.max);
  if (bad !== undefined) return { ok: false, error: `${bad} is too big. Use numbers from ${limits.min} to ${limits.max}.` };
  return r;
}
