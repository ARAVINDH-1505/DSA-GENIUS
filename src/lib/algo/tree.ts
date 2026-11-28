/**
 * Binary tree helpers shared by tracers, reference answers, and tests.
 *
 * Trees are written in "level order": the root first, then each level from left to right.
 * A null means "no child here". Children of a missing node are not written.
 * Example: [1, 2, 3, null, 4] is
 *
 *        1
 *       / \
 *      2   3
 *       \
 *        4
 */

export type LevelOrder = (number | null)[];

export type TNode = { val: number; left: TNode | null; right: TNode | null };

export function buildTree(values: LevelOrder): TNode | null {
  if (values.length === 0 || values[0] === null || values[0] === undefined) return null;
  const root: TNode = { val: values[0], left: null, right: null };
  const queue: TNode[] = [root];
  let head = 0;
  let i = 1;
  while (head < queue.length && i < values.length) {
    const node = queue[head++]!;
    const l = values[i++];
    if (l !== null && l !== undefined) {
      node.left = { val: l, left: null, right: null };
      queue.push(node.left);
    }
    if (i >= values.length) break;
    const r = values[i++];
    if (r !== null && r !== undefined) {
      node.right = { val: r, left: null, right: null };
      queue.push(node.right);
    }
  }
  return root;
}

/** Writes a tree back in level order, without trailing nulls. */
export function toLevelOrder(root: TNode | null): LevelOrder {
  if (!root) return [];
  const out: LevelOrder = [];
  const queue: (TNode | null)[] = [root];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head]!;
    if (node === null) {
      out.push(null);
      continue;
    }
    out.push(node.val);
    queue.push(node.left, node.right);
  }
  while (out.length > 0 && out[out.length - 1] === null) out.pop();
  return out;
}

/**
 * Parses text like "[1, 2, 3, null, 4]" or "1,2,3,null,4".
 * Returns a plain-English error for bad input.
 */
export function parseLevelOrder(text: string): { ok: true; value: LevelOrder } | { ok: false; error: string } {
  const inner = text.trim().replace(/^\[/, "").replace(/\]$/, "").trim();
  if (inner === "") return { ok: true, value: [] };
  const parts = inner.split(/[\s,]+/).filter((p) => p.length > 0);
  const values: LevelOrder = [];
  for (let k = 0; k < parts.length; k++) {
    const p = parts[k]!;
    if (/^(null|none|n|-)$/i.test(p)) {
      values.push(null);
      continue;
    }
    if (!/^-?\d+$/.test(p)) return { ok: false, error: `Item ${k + 1} ("${p}") is not a whole number or null.` };
    values.push(Number(p));
  }
  if (values[0] === null) return { ok: false, error: "The first item is the root. It cannot be null unless the tree is empty." };
  return { ok: true, value: values };
}
