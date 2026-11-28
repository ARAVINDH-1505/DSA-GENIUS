/**
 * Seeded generators for large test inputs.
 * The same seed always gives the same input, so test runs are repeatable.
 * Each generator returns the full argument list for the function.
 */
import type { Generator } from "../../src/content/lessonSchema";
import { randomInt, seededRandom } from "../../src/lib/algo/codec";

/** Fisher-Yates shuffle with a seeded random source. */
function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function generate(g: Generator): unknown[] {
  const rand = seededRandom(g.seed);
  const min = g.min ?? -1000;
  const max = g.max ?? 1000;
  switch (g.gen) {
    case "random-int-array":
      return [Array.from({ length: g.n }, () => randomInt(rand, min, max))];

    case "constant-int-array":
      return [Array.from({ length: g.n }, () => g.value ?? 0)];

    case "random-int":
      // One whole number between min and max (n is not used).
      return [randomInt(rand, min, max)];

    case "shuffled-range":
      // The numbers 1..n in random order: no value appears twice.
      return [
        shuffle(
          Array.from({ length: g.n }, (_, i) => i + 1),
          rand,
        ),
      ];

    case "sorted-random-int-array":
      // Random values, sorted from smallest to largest (repeats are likely).
      return [Array.from({ length: g.n }, () => randomInt(rand, min, max)).sort((a, b) => a - b)];

    case "array-and-ints":
      // A random array, then the whole numbers listed in "extra" as more arguments.
      return [Array.from({ length: g.n }, () => randomInt(rand, min, max)), ...(g.extra ?? [])];

    case "array-and-int":
      // A random array and one extra whole number (given as "value").
      return [Array.from({ length: g.n }, () => randomInt(rand, min, max)), g.value ?? 0];

    // ----- Input text for "io" programs. Each returns [inputText]. -----

    case "io-count-then-numbers": {
      // First line: n. Second line: n numbers.
      const nums = Array.from({ length: g.n }, () => randomInt(rand, min, max));
      return [`${g.n}\n${nums.join(" ")}\n`];
    }

    case "io-pairs": {
      // n lines, each with two numbers, until the end of the input.
      const lines = Array.from({ length: g.n }, () => `${randomInt(rand, min, max)} ${randomInt(rand, min, max)}`);
      return [`${lines.join("\n")}\n`];
    }

    case "io-matrix": {
      // First line: rows and columns. Then one line per row.
      const cols = g.cols ?? g.n;
      const rows = Array.from({ length: g.n }, () => Array.from({ length: cols }, () => randomInt(rand, min, max)).join(" "));
      return [`${g.n} ${cols}\n${rows.join("\n")}\n`];
    }

    case "complete-tree":
      // A complete tree: every level is full except maybe the last. Its height is about log2(n),
      // so recursive solutions do not run out of stack.
      return [Array.from({ length: g.n }, () => randomInt(rand, min, max))];

    case "tree-pre-in": {
      // A complete tree with the distinct values 1..n in random places.
      // Returns its preorder and inorder lists.
      const values = shuffle(
        Array.from({ length: g.n }, (_, i) => i + 1),
        rand,
      );
      const pre: number[] = [];
      const ino: number[] = [];
      // Node k (0-based) has children 2k+1 and 2k+2. Walk without recursion.
      const stack: { k: number; state: 0 | 1 }[] = [];
      // Preorder
      const s1: number[] = [0];
      while (s1.length) {
        const k = s1.pop()!;
        if (k >= g.n) continue;
        pre.push(values[k]!);
        s1.push(2 * k + 2, 2 * k + 1);
      }
      // Inorder
      let k = 0;
      while (stack.length || k < g.n) {
        while (k < g.n) {
          stack.push({ k, state: 0 });
          k = 2 * k + 1;
        }
        const top = stack.pop()!;
        ino.push(values[top.k]!);
        k = 2 * top.k + 2;
      }
      return [pre, ino];
    }
  }
}
