/**
 * All tracers, by id. Lessons refer to tracers by these ids in lesson.json.
 * To add an algorithm: write a tracer in tracers/, then add it here.
 */
import type { TracerDef } from "./core/types";
import { kadaneBruteTracer, kadaneTracer } from "./tracers/kadane";
import { inorderTracer, levelorderTracer, postorderTracer, preorderTracer } from "./tracers/trees";
import { dupPairsTracer, dupSortTracer, ioSumMaxTracer, sumArrayTracer, toBinaryTracer } from "./tracers/foundations";
import { buildSquaresTracer, countPalindromesTracer, firstAboveTracer, moveZerosTracer } from "./tracers/foundationsB";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TRACERS: Record<string, TracerDef<any>> = {
  [kadaneTracer.id]: kadaneTracer,
  [kadaneBruteTracer.id]: kadaneBruteTracer,
  [preorderTracer.id]: preorderTracer,
  [inorderTracer.id]: inorderTracer,
  [postorderTracer.id]: postorderTracer,
  [levelorderTracer.id]: levelorderTracer,
  [dupPairsTracer.id]: dupPairsTracer,
  [dupSortTracer.id]: dupSortTracer,
  [toBinaryTracer.id]: toBinaryTracer,
  [sumArrayTracer.id]: sumArrayTracer,
  [ioSumMaxTracer.id]: ioSumMaxTracer,
  [firstAboveTracer.id]: firstAboveTracer,
  [countPalindromesTracer.id]: countPalindromesTracer,
  [buildSquaresTracer.id]: buildSquaresTracer,
  [moveZerosTracer.id]: moveZerosTracer,
};

export function getTracer(id: string): TracerDef<unknown> | undefined {
  return TRACERS[id];
}
