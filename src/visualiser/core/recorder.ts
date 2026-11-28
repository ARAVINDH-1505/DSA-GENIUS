/**
 * Runs a tracer and records every step it emits.
 * Because all steps are stored, the player can go back and forward freely.
 */
import type { Recorder, Step, TracerDef } from "./types";

/** Safety limit, so a large custom input cannot freeze the page. */
export const MAX_STEPS = 5000;

export class StepLimitError extends Error {
  constructor() {
    super("Too many steps");
  }
}

export type Recording =
  | { ok: true; steps: Step[]; result: unknown; truncated: boolean }
  | { ok: false; error: string };

export function record<I>(def: TracerDef<I>, text: string, maxSteps = MAX_STEPS): Recording {
  const parsed = def.parse(text);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const steps: Step[] = [];
  let ops = 0;
  let space = 0;
  const rec: Recorder = {
    count: (n = 1) => {
      ops += n;
    },
    setSpace: (n) => {
      space = n;
    },
    emit: (s) => {
      if (steps.length >= maxSteps) throw new StepLimitError();
      steps.push({ ...s, ops, space });
    },
  };

  try {
    const result = def.run(parsed.value, rec);
    if (steps.length === 0) return { ok: false, error: "This input gave no steps to show." };
    return { ok: true, steps, result, truncated: false };
  } catch (e) {
    if (e instanceof StepLimitError) {
      return { ok: true, steps, result: undefined, truncated: true };
    }
    return { ok: false, error: `Something went wrong while running the algorithm: ${(e as Error).message}` };
  }
}
