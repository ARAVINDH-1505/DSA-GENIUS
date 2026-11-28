/**
 * Types for the visualiser engine.
 *
 * How the engine works:
 *   1. A tracer runs the algorithm on the input and emits one Step for each small action.
 *   2. The recorder collects all Steps in a list first.
 *   3. The player moves an index through that list. "Step back" is just index - 1.
 *   4. Views (2D or 3D) and panels draw the current Step.
 */
import type { VisualState } from "@/lib/visualLanguage";

// ---------- What to draw ----------

export type ArrayScene = {
  kind: "array";
  values: number[];
  /** State of each cell, by index. Cells not listed are "normal". */
  marks: Partial<Record<number, VisualState>>;
  /** Named arrows under cells, for example i, left, right. */
  pointers: { name: string; index: number }[];
  /** Highlighted ranges, for example the current block. */
  ranges: { from: number; to: number; label: string; state: VisualState }[];
};

export type TreeNodeView = { id: number; value: number; left: number | null; right: number | null };

export type TreeScene = {
  kind: "tree";
  nodes: TreeNodeView[];
  root: number | null;
  /** State of each node, by node id. Nodes not listed are "normal". */
  marks: Partial<Record<number, VisualState>>;
  pointers: { name: string; id: number }[];
  /** Lists shown under the tree, for example the answer or the queue. */
  lists: { label: string; values: number[] }[];
};

export type Scene = ArrayScene | TreeScene;
export type ViewKind = Scene["kind"];

// ---------- One step ----------

export type Step = {
  /** Abstract code point. Each language file marks this point with "@viz:<point>". */
  point: string;
  /** A short plain-English sentence: what happens and why. */
  caption: string;
  /** What changed in this step, for example "best changed from 4 to 6." */
  changed: string;
  scene: Scene;
  vars: { name: string; value: string }[];
  /** Function calls that are waiting, oldest first. Empty for algorithms without recursion. */
  callStack: { fn: string; detail: string }[];
  /** Basic operations so far (additions and comparisons that the lesson counts). */
  ops: number;
  /** Extra memory in use now, in units the tracer describes with spaceLabel. */
  space: number;
};

export type ParseResult<I> = { ok: true; value: I } | { ok: false; error: string };

export interface Recorder {
  /** Add to the basic operation counter. */
  count(n?: number): void;
  /** Set the current extra memory. */
  setSpace(n: number): void;
  /** Save one step. Throws StepLimitError if there are too many steps. */
  emit(step: Omit<Step, "ops" | "space">): void;
}

export interface TracerDef<I = unknown> {
  id: string;
  title: string;
  view: ViewKind;
  /** Every point this tracer may emit. The validator checks that each code file marks all of them. */
  points: readonly string[];
  complexity: { time: string; space: string };
  /** What the extra memory counter measures, for example "calls on the stack". */
  spaceLabel: string;
  inputLabel: string;
  inputHelp: string;
  /** True if the input is several lines of text (for programs that read input). */
  multiline?: boolean;
  samples: { label: string; input: string }[];
  parse(text: string): ParseResult<I>;
  run(input: I, rec: Recorder): unknown;
}
