/**
 * Trusted reference answers, written in TypeScript and kept apart from the lesson code.
 *
 * The test runner uses them in two ways:
 * 1. For written test cases: the reference must agree with the "expected" value in tests.json.
 *    This catches a typo in either one.
 * 2. For generated large cases: the reference gives the expected value.
 *
 * Each fast reference is also checked against a slow, obviously correct "brute" version
 * on many random small inputs (see tests/references.test.ts).
 */
import { buildTree, type LevelOrder, type TNode } from "../../src/lib/algo/tree";
import { FOUNDATION_IO_REFERENCES, FOUNDATION_REFERENCES } from "./references-foundations";
import { FOUNDATION_B_REFERENCES } from "./references-foundations-b";

// ---------- Arrays ----------

/** Largest sum of a non-empty block of neighbouring items. An empty array gives 0 by agreement. */
export function maxSubarray(nums: number[]): number {
  if (nums.length === 0) return 0;
  let current = nums[0]!;
  let best = nums[0]!;
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i]!, current + nums[i]!);
    best = Math.max(best, current);
  }
  return best;
}

export function maxSubarrayBrute(nums: number[]): number {
  if (nums.length === 0) return 0;
  let best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i; j < nums.length; j++) {
      let s = 0;
      for (let k = i; k <= j; k++) s += nums[k]!;
      best = Math.max(best, s);
    }
  }
  return best;
}

/** Same as maxSubarray, but choosing no items (total 0) is allowed. */
export function maxSubarrayAllowEmpty(nums: number[]): number {
  return Math.max(0, maxSubarray(nums));
}

export function maxSubarrayAllowEmptyBrute(nums: number[]): number {
  return Math.max(0, maxSubarrayBrute(nums));
}

/** Largest sum of a non-empty block when the array is a circle (the end joins the start). Empty gives 0. */
export function maxCircular(nums: number[]): number {
  if (nums.length === 0) return 0;
  let total = 0;
  let curMax = 0;
  let bestMax = -Infinity;
  let curMin = 0;
  let bestMin = Infinity;
  for (const x of nums) {
    total += x;
    curMax = Math.max(x, curMax + x);
    bestMax = Math.max(bestMax, curMax);
    curMin = Math.min(x, curMin + x);
    bestMin = Math.min(bestMin, curMin);
  }
  // If every item is negative, the wrap-around block would be empty, which is not allowed.
  return bestMax < 0 ? bestMax : Math.max(bestMax, total - bestMin);
}

export function maxCircularBrute(nums: number[]): number {
  const n = nums.length;
  if (n === 0) return 0;
  let best = -Infinity;
  for (let start = 0; start < n; start++) {
    let s = 0;
    for (let len = 1; len <= n; len++) {
      s += nums[(start + len - 1) % n]!;
      best = Math.max(best, s);
    }
  }
  return best;
}

/**
 * Largest sum of a non-empty block, where you may delete at most one item from the block.
 * The block must still have at least one item after the delete. Empty array gives 0.
 */
export function maxSumOneDeletion(nums: number[]): number {
  if (nums.length === 0) return 0;
  let keep = nums[0]!; // best block ending here, nothing deleted
  let deleted = -Infinity; // best block ending here, one item deleted
  let best = nums[0]!;
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i]!;
    const newDeleted = Math.max(deleted + x, keep); // delete x, or keep x after an earlier delete
    keep = Math.max(keep + x, x);
    deleted = newDeleted;
    best = Math.max(best, keep, deleted);
  }
  return best;
}

export function maxSumOneDeletionBrute(nums: number[]): number {
  const n = nums.length;
  if (n === 0) return 0;
  let best = -Infinity;
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let s = 0;
      for (let k = i; k <= j; k++) s += nums[k]!;
      best = Math.max(best, s); // no delete
      if (j > i) {
        for (let d = i; d <= j; d++) best = Math.max(best, s - nums[d]!); // delete one, block stays non-empty
      }
    }
  }
  return best;
}

// ---------- Trees ----------

export function preorder(level: LevelOrder): number[] {
  const out: number[] = [];
  const stack: (TNode | null)[] = [buildTree(level)];
  while (stack.length) {
    const node = stack.pop()!;
    if (!node) continue;
    out.push(node.val);
    stack.push(node.right, node.left);
  }
  return out;
}

export function inorder(level: LevelOrder): number[] {
  const out: number[] = [];
  const stack: TNode[] = [];
  let node = buildTree(level);
  while (node || stack.length) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop()!;
    out.push(node.val);
    node = node.right;
  }
  return out;
}

export function postorder(level: LevelOrder): number[] {
  // Reverse of a "root, right, left" walk.
  const out: number[] = [];
  const stack: (TNode | null)[] = [buildTree(level)];
  while (stack.length) {
    const node = stack.pop()!;
    if (!node) continue;
    out.push(node.val);
    stack.push(node.left, node.right);
  }
  return out.reverse();
}

export function levelorder(level: LevelOrder): number[] {
  const root = buildTree(level);
  if (!root) return [];
  const out: number[] = [];
  const queue: TNode[] = [root];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head]!;
    out.push(node.val);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
  return out;
}

export function maxDepth(level: LevelOrder): number {
  const root = buildTree(level);
  if (!root) return 0;
  let depth = 0;
  let current: TNode[] = [root];
  while (current.length) {
    depth++;
    const next: TNode[] = [];
    for (const n of current) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    current = next;
  }
  return depth;
}

export function rightSideView(level: LevelOrder): number[] {
  const root = buildTree(level);
  if (!root) return [];
  const out: number[] = [];
  let current: TNode[] = [root];
  while (current.length) {
    out.push(current[current.length - 1]!.val);
    const next: TNode[] = [];
    for (const n of current) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    current = next;
  }
  return out;
}

/** Rebuilds a tree from preorder and inorder lists (distinct values), and returns its postorder list. */
export function buildPostorder(pre: number[], ino: number[]): number[] {
  if (pre.length !== ino.length) throw new Error("preorder and inorder must have the same length");
  const where = new Map(ino.map((v, i) => [v, i]));
  const out: number[] = [];
  // Each task is a range of preorder and inorder. We emit postorder by processing "root" after children.
  type Task = { preLo: number; inLo: number; size: number; emit: boolean };
  const stack: Task[] = [{ preLo: 0, inLo: 0, size: pre.length, emit: false }];
  while (stack.length) {
    const t = stack.pop()!;
    if (t.size <= 0) continue;
    const root = pre[t.preLo]!;
    if (t.emit) {
      out.push(root);
      continue;
    }
    const mid = where.get(root);
    if (mid === undefined) throw new Error("value missing from inorder");
    const leftSize = mid - t.inLo;
    stack.push({ ...t, emit: true });
    stack.push({ preLo: t.preLo + 1 + leftSize, inLo: mid + 1, size: t.size - 1 - leftSize, emit: false });
    stack.push({ preLo: t.preLo + 1, inLo: t.inLo, size: leftSize, emit: false });
  }
  return out;
}

// ---------- Registry: id used in lesson.json / problem.json "reference" fields ----------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const REFERENCES: Record<string, (...args: any[]) => unknown> = {
  "max-subarray": maxSubarray,
  "max-subarray-allow-empty": maxSubarrayAllowEmpty,
  "max-circular-subarray": maxCircular,
  "max-sum-one-deletion": maxSumOneDeletion,
  preorder,
  inorder,
  postorder,
  levelorder,
  "max-depth": maxDepth,
  "right-side-view": rightSideView,
  "build-postorder": buildPostorder,
  ...FOUNDATION_REFERENCES,
  ...FOUNDATION_B_REFERENCES,
};
/** Whole-program references: input text in, printed text out. */
export const IO_REFERENCES: Record<string, (input: string) => string> = { ...FOUNDATION_IO_REFERENCES };
