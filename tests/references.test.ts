/**
 * Checks each fast reference answer against a slow, simple brute-force version
 * on many random small inputs. If they ever disagree, a reference is wrong.
 */
import { describe, expect, it } from "vitest";
import { randomInt, seededRandom } from "@/lib/algo/codec";
import { generate } from "../scripts/algo-tests/generators";
import {
  buildPostorder,
  inorder,
  levelorder,
  maxCircular,
  maxCircularBrute,
  maxDepth,
  maxSubarray,
  maxSubarrayAllowEmpty,
  maxSubarrayAllowEmptyBrute,
  maxSubarrayBrute,
  maxSumOneDeletion,
  maxSumOneDeletionBrute,
  postorder,
  preorder,
  rightSideView,
} from "../scripts/algo-tests/references";
import { buildTree, toLevelOrder, type LevelOrder, type TNode } from "@/lib/algo/tree";

const rand = seededRandom(2026);
const randomArray = (maxLen: number, lo = -20, hi = 20) =>
  Array.from({ length: randomInt(rand, 0, maxLen) }, () => randomInt(rand, lo, hi));

const PAIRS: [string, (a: number[]) => number, (a: number[]) => number][] = [
  ["max subarray", maxSubarray, maxSubarrayBrute],
  ["max subarray (empty allowed)", maxSubarrayAllowEmpty, maxSubarrayAllowEmptyBrute],
  ["max circular", maxCircular, maxCircularBrute],
  ["max with one deletion", maxSumOneDeletion, maxSumOneDeletionBrute],
];

describe("array references agree with brute force", () => {
  for (const [name, fast, slow] of PAIRS) {
    it(name, () => {
      for (let t = 0; t < 3000; t++) {
        const a = randomArray(9);
        expect(fast(a), `input ${JSON.stringify(a)}`).toBe(slow(a));
      }
    });
  }
});

/** A random tree with distinct values 1..n, as a linked structure. */
function randomTree(n: number): TNode | null {
  let root: TNode | null = null;
  const values = Array.from({ length: n }, (_, i) => i + 1).sort(() => rand() - 0.5);
  for (const v of values) {
    const node: TNode = { val: v, left: null, right: null };
    if (!root) {
      root = node;
      continue;
    }
    let cur = root;
    for (;;) {
      const goLeft = rand() < 0.5;
      const next = goLeft ? cur.left : cur.right;
      if (!next) {
        if (goLeft) cur.left = node;
        else cur.right = node;
        break;
      }
      cur = next;
    }
  }
  return root;
}

function recPre(n: TNode | null, out: number[] = []): number[] {
  if (n) {
    out.push(n.val);
    recPre(n.left, out);
    recPre(n.right, out);
  }
  return out;
}
function recIn(n: TNode | null, out: number[] = []): number[] {
  if (n) {
    recIn(n.left, out);
    out.push(n.val);
    recIn(n.right, out);
  }
  return out;
}
function recPost(n: TNode | null, out: number[] = []): number[] {
  if (n) {
    recPost(n.left, out);
    recPost(n.right, out);
    out.push(n.val);
  }
  return out;
}
function recDepth(n: TNode | null): number {
  return n ? 1 + Math.max(recDepth(n.left), recDepth(n.right)) : 0;
}

describe("tree references agree with simple recursive versions", () => {
  it("level order round trip, traversals, depth, rebuild", () => {
    for (let t = 0; t < 1500; t++) {
      const tree = randomTree(randomInt(rand, 0, 12));
      const level: LevelOrder = toLevelOrder(tree);
      expect(toLevelOrder(buildTree(level))).toEqual(level);
      expect(preorder(level)).toEqual(recPre(tree));
      expect(inorder(level)).toEqual(recIn(tree));
      expect(postorder(level)).toEqual(recPost(tree));
      expect(levelorder(level)).toEqual(level.filter((v) => v !== null));
      expect(maxDepth(level)).toBe(recDepth(tree));
      expect(rightSideView(level).length).toBe(recDepth(tree));
      expect(buildPostorder(recPre(tree), recIn(tree))).toEqual(recPost(tree));
    }
  });

  it("right side view picks the last node of each level", () => {
    expect(rightSideView([1, 2, 3, null, 5, null, 4])).toEqual([1, 3, 4]);
    expect(rightSideView([1, 2, 3, 4])).toEqual([1, 3, 4]);
  });
});

describe("generators", () => {
  it("are repeatable with the same seed", () => {
    const g = { gen: "random-int-array" as const, n: 50, seed: 9, min: -5, max: 5 };
    expect(generate(g)).toEqual(generate(g));
  });

  it("tree-pre-in gives lists that rebuild to a valid postorder", () => {
    const [pre, ino] = generate({ gen: "tree-pre-in", n: 31, seed: 3 }) as [number[], number[]];
    expect([...pre].sort((a, b) => a - b)).toEqual([...ino].sort((a, b) => a - b));
    // In a complete tree of 31 nodes (values placed in level order), inorder position 15 is the root.
    expect(ino[15]).toBe(pre[0]);
    expect(buildPostorder(pre, ino)).toHaveLength(31);
  });
});

// ---------- Foundations (Stage 5a) ----------

import * as F from "../scripts/algo-tests/references-foundations";

describe("foundation references agree with brute force", () => {
  const arrayPairs: [string, (a: number[]) => unknown, (a: number[]) => unknown][] = [
    ["has duplicate", F.hasDuplicate, F.hasDuplicateBrute],
    ["count above average", F.countAboveAverage, F.countAboveAverageBrute],
    ["first repeat", F.firstRepeat, F.firstRepeatBrute],
    ["smallest missing positive", F.smallestMissingPositive, F.smallestMissingPositiveBrute],
    ["sum", F.sumArray, F.sumArrayBrute],
    ["count evens", F.countEvens, F.countEvensBrute],
    ["reverse", F.reverseArray, F.reverseArrayBrute],
  ];
  for (const [name, fast, slow] of arrayPairs) {
    it(name, () => {
      for (let t = 0; t < 3000; t++) {
        const a = randomArray(9, -6, 12);
        expect(fast(a), `input ${JSON.stringify(a)}`).toEqual(slow(a));
      }
    });
  }

  it("rotate right, for k from -20 to 20", () => {
    for (let t = 0; t < 2000; t++) {
      const a = randomArray(7);
      const k = randomInt(rand, -20, 20);
      expect(F.rotateRight(a, k), `input ${JSON.stringify(a)}, k ${k}`).toEqual(F.rotateRightBrute(a, k));
    }
  });

  it("binary digits and counting ones, for 0 to 5000", () => {
    for (let n = 0; n <= 5000; n++) {
      expect(F.toBinary(n)).toEqual(F.toBinaryBrute(n));
      expect(F.countOnes(n)).toBe(F.countOnesBrute(n));
    }
  });

  it("bits to flip, on random pairs", () => {
    for (let t = 0; t < 3000; t++) {
      const a = randomInt(rand, 0, 2147483647);
      const b = randomInt(rand, 0, 2147483647);
      expect(F.bitsToFlip(a, b)).toBe(F.bitsToFlipBrute(a, b));
    }
  });

  it("total ones from 0 to n, for 0 to 3000", () => {
    let running = 0;
    for (let n = 0; n <= 3000; n++) {
      running += F.countOnesBrute(n);
      expect(F.totalOnes(n)).toBe(running);
    }
    expect(F.totalOnesBrute(1000)).toBe(F.totalOnes(1000));
  });
});

// ---------- Foundations (Stage 5b) ----------

import * as B from "../scripts/algo-tests/references-foundations-b";

describe("Stage 5b references agree with brute force", () => {
  const arrayPairs: [string, (a: number[]) => unknown, (a: number[]) => unknown][] = [
    ["longest run", B.longestRun, B.longestRunBrute],
    ["count palindromes", B.countPalindromes, B.countPalindromesBrute],
    ["running totals", B.runningTotals, B.runningTotalsBrute],
    ["move zeros", B.moveZeros, B.moveZerosBrute],
    ["min and max", B.minMax, B.minMaxBrute],
  ];
  for (const [name, fast, slow] of arrayPairs) {
    it(name, () => {
      for (let t = 0; t < 3000; t++) {
        const a = randomArray(9, -3, 3);
        expect(fast(a), `input ${JSON.stringify(a)}`).toEqual(slow(a));
      }
    });
  }

  it("first above, remove value, clamp all", () => {
    for (let t = 0; t < 3000; t++) {
      const a = randomArray(9);
      const k = randomInt(rand, -25, 25);
      expect(B.firstAbove(a, k)).toBe(B.firstAboveBrute(a, k));
      expect(B.removeValue(a, k % 5)).toEqual(B.removeValueBrute(a, k % 5));
      const lo = Math.min(k, 3);
      const hi = Math.max(k, 3);
      expect(B.clampAll(a, lo, hi)).toEqual(B.clampAllBrute(a, lo, hi));
    }
  });

  it("remove duplicates from sorted lists, and sort colours", () => {
    for (let t = 0; t < 3000; t++) {
      const sorted = randomArray(9, -4, 4).sort((x, y) => x - y);
      expect(B.removeDuplicatesSorted(sorted)).toEqual(B.removeDuplicatesSortedBrute(sorted));
      const colours = randomArray(9, 0, 2);
      expect(B.sortColours(colours)).toEqual(B.sortColoursBrute(colours));
    }
  });

  it("digit sum, digital root, collatz, next palindrome, squares, growing copies", () => {
    for (let n = 0; n <= 20000; n++) {
      expect(B.digitSum(-n)).toBe(B.digitSumBrute(-n));
      expect(B.digitalRoot(n)).toBe(B.digitalRootBrute(n));
      expect(B.nextPalindrome(n), `n ${n}`).toBe(B.nextPalindromeBrute(n));
      expect(B.copiesWhenGrowing(n)).toBe(B.copiesWhenGrowingBrute(n));
    }
    for (let n = 1; n <= 3000; n++) expect(B.collatzSteps(n)).toBe(B.collatzStepsBrute(n));
    expect(B.collatzSteps(704511)).toBe(B.collatzStepsBrute(704511));
    for (let n = -3; n <= 50; n++) expect(B.buildSquares(n)).toEqual(B.buildSquaresBrute(n));
    // Large values used in the tests: the clever next palindrome must match the simple search.
    for (const n of [2147483647, 1234554321, 999999999, 1000000000]) expect(B.nextPalindrome(n)).toBe(B.nextPalindromeBrute(n));
  });
});
