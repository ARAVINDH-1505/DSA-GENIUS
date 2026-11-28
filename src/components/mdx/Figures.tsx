/**
 * Static pictures for the "Visual explanation" section of a lesson.
 * They reuse the visualiser's 2D views, so the pictures match the animations.
 *
 * In MDX (props are plain strings):
 *   <ArrayFigure values="-2, 1, -3, 4" from="3" to="3" label="best block" />
 *   <TreeFigure values="[1, 2, 3, null, 4]" />
 */
import { parseLevelOrder } from "@/lib/algo/tree";
import type { VisualState } from "@/lib/visualLanguage";
import type { ArrayScene, TreeScene } from "@/visualiser/core/types";
import { toTreeNodes } from "@/visualiser/tracers/trees";
import { ArrayView } from "@/visualiser/views2d/ArrayView";
import { TreeView2D } from "@/visualiser/views2d/TreeView2D";

export function ArrayFigure({ values, from, to, label }: { values: string; from?: string; to?: string; label?: string }) {
  const nums = values.split(/[\s,]+/).filter(Boolean).map(Number);
  const f = from !== undefined ? Number(from) : null;
  const t = to !== undefined ? Number(to) : null;
  const marks: Partial<Record<number, VisualState>> = {};
  if (f !== null && t !== null) for (let i = f; i <= t; i++) marks[i] = "done";
  const scene: ArrayScene = {
    kind: "array",
    values: nums,
    marks,
    pointers: [],
    ranges: f !== null && t !== null ? [{ from: f, to: t, label: label ?? "", state: "done" }] : [],
  };
  return (
    <figure className="my-5 overflow-x-auto rounded-xl border border-line bg-card p-3">
      <ArrayView scene={scene} />
      {label && <figcaption className="mt-1 text-center text-sm text-muted">Items {f} to {t}: {label}.</figcaption>}
    </figure>
  );
}

export function TreeFigure({ values }: { values: string }) {
  const parsed = parseLevelOrder(values);
  if (!parsed.ok) throw new Error(`TreeFigure: ${parsed.error}`);
  const { nodes, root } = toTreeNodes(parsed.value);
  const scene: TreeScene = { kind: "tree", nodes, root, marks: {}, pointers: [], lists: [] };
  return (
    <figure className="my-5 overflow-x-auto rounded-xl border border-line bg-card p-3">
      <TreeView2D scene={scene} />
      <figcaption className="mt-1 text-center text-sm text-muted">The tree {values}</figcaption>
    </figure>
  );
}
