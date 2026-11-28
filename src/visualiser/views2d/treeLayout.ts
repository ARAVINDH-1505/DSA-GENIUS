/**
 * Places tree nodes on a grid: x follows inorder position, y follows depth.
 * Both the 2D and the 3D views use this, so they always show the same shape.
 */
import type { TreeNodeView } from "../core/types";

export type Placed = { id: number; col: number; depth: number };

export function layoutTree(nodes: TreeNodeView[], root: number | null): { placed: Map<number, Placed>; cols: number; depth: number } {
  const placed = new Map<number, Placed>();
  if (root === null) return { placed, cols: 0, depth: 0 };
  let col = 0;
  let maxDepth = 0;
  // Inorder walk without recursion, tracking depth.
  const stack: { id: number; depth: number }[] = [];
  let cur: { id: number; depth: number } | null = { id: root, depth: 0 };
  while (cur || stack.length) {
    while (cur) {
      stack.push(cur);
      const left: number | null = nodes[cur.id]!.left;
      cur = left === null ? null : { id: left, depth: cur.depth + 1 };
    }
    const top = stack.pop()!;
    placed.set(top.id, { id: top.id, col: col++, depth: top.depth });
    maxDepth = Math.max(maxDepth, top.depth);
    const right: number | null = nodes[top.id]!.right;
    cur = right === null ? null : { id: right, depth: top.depth + 1 };
  }
  return { placed, cols: col, depth: maxDepth + 1 };
}
