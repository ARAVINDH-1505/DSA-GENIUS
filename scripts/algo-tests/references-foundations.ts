/**
 * Reference answers for Group 1 (Foundations), lessons in Stage 5a.
 * Each fast reference has a slow, obviously correct brute-force partner,
 * checked against it in tests/references.test.ts.
 */

// ---------- How to think about problems ----------

export function hasDuplicate(nums: number[]): boolean {
  return new Set(nums).size !== nums.length;
}
export function hasDuplicateBrute(nums: number[]): boolean {
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] === nums[j]) return true;
  return false;
}

export function countAboveAverage(nums: number[]): number {
  const n = nums.length;
  if (n === 0) return 0;
  const total = nums.reduce((a, b) => a + b, 0);
  return nums.filter((x) => x * n > total).length;
}
export function countAboveAverageBrute(nums: number[]): number {
  // Exact fractions: compare x with total / n using BigInt cross-multiplication.
  const n = BigInt(nums.length);
  if (n === 0n) return 0;
  const total = nums.reduce((a, b) => a + BigInt(b), 0n);
  return nums.filter((x) => BigInt(x) * n > total).length;
}

export function firstRepeat(nums: number[]): number[] {
  const seen = new Set<number>();
  for (const x of nums) {
    if (seen.has(x)) return [x];
    seen.add(x);
  }
  return [];
}
export function firstRepeatBrute(nums: number[]): number[] {
  for (let j = 0; j < nums.length; j++) for (let i = 0; i < j; i++) if (nums[i] === nums[j]) return [nums[j]!];
  return [];
}

export function smallestMissingPositive(nums: number[]): number {
  const s = new Set(nums);
  let a = 1;
  while (s.has(a)) a++;
  return a;
}
export function smallestMissingPositiveBrute(nums: number[]): number {
  for (let a = 1; ; a++) if (!nums.includes(a)) return a;
}

// ---------- How a computer stores data ----------

export function toBinary(n: number): number[] {
  if (n < 0) throw new Error("toBinary needs n >= 0");
  return n.toString(2).split("").map(Number);
}
export function toBinaryBrute(n: number): number[] {
  if (n === 0) return [0];
  const out: number[] = [];
  let m = n;
  while (m > 0) {
    out.unshift(m % 2);
    m = Math.floor(m / 2);
  }
  return out;
}

export function countOnes(n: number): number {
  return toBinary(n).filter((d) => d === 1).length;
}
export function countOnesBrute(n: number): number {
  let c = 0;
  for (let m = n; m > 0; m = Math.floor(m / 2)) c += m % 2;
  return c;
}

export function bitsToFlip(a: number, b: number): number {
  return countOnes((a ^ b) >>> 0);
}
export function bitsToFlipBrute(a: number, b: number): number {
  let c = 0;
  for (let k = 0; k < 32; k++) if (Math.floor(a / 2 ** k) % 2 !== Math.floor(b / 2 ** k) % 2) c++;
  return c;
}

/** Total number of 1 bits in all whole numbers from 0 to n. Counts each bit position separately. */
export function totalOnes(n: number): number {
  let total = 0;
  for (let k = 0; k < 32; k++) {
    const half = 2 ** k;
    const cycle = half * 2;
    total += Math.floor((n + 1) / cycle) * half + Math.max(0, ((n + 1) % cycle) - half);
  }
  return total;
}
export function totalOnesBrute(n: number): number {
  let t = 0;
  for (let i = 0; i <= n; i++) t += countOnesBrute(i);
  return t;
}

// ---------- C, Java, and Python side by side ----------

export function sumArray(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0);
}
export function sumArrayBrute(nums: number[]): number {
  let t = 0n;
  for (const x of nums) t += BigInt(x);
  return Number(t);
}

export function countEvens(nums: number[]): number {
  return nums.filter((x) => x % 2 === 0).length;
}
export function countEvensBrute(nums: number[]): number {
  return nums.filter((x) => Math.abs(x) % 2 === 0).length;
}

export function reverseArray(nums: number[]): number[] {
  return [...nums].reverse();
}
export function reverseArrayBrute(nums: number[]): number[] {
  const out: number[] = [];
  for (let i = nums.length - 1; i >= 0; i--) out.push(nums[i]!);
  return out;
}

/** Moves every item k places to the right, wrapping around. A negative k moves left. */
export function rotateRight(nums: number[], k: number): number[] {
  const n = nums.length;
  if (n === 0) return [];
  const s = ((k % n) + n) % n;
  return [...nums.slice(n - s), ...nums.slice(0, n - s)];
}
export function rotateRightBrute(nums: number[], k: number): number[] {
  let a = [...nums];
  if (a.length === 0) return a;
  const steps = Math.abs(k) % a.length;
  for (let t = 0; t < steps; t++) a = k > 0 ? [a[a.length - 1]!, ...a.slice(0, -1)] : [...a.slice(1), a[0]!];
  return a;
}

// ---------- Input and output (whole programs: input text -> printed text) ----------

const tokens = (input: string) => input.split(/\s+/).filter(Boolean);

/** First number n, then n numbers. Print the sum, then the largest value (or "empty"). */
export function ioSumMax(input: string): string {
  const t = tokens(input).map(Number);
  const n = t[0] ?? 0;
  const nums = t.slice(1, 1 + n);
  const sum = nums.reduce((a, b) => a + b, 0);
  // A loop, not Math.max(...nums): spreading 200000 values overflows the call stack.
  let biggest = -Infinity;
  for (const x of nums) if (x > biggest) biggest = x;
  return `${sum}\n${n === 0 ? "empty" : biggest}\n`;
}

/** First number n, then n numbers. Print them in reverse order on one line. */
export function ioReversePrint(input: string): string {
  const t = tokens(input).map(Number);
  const n = t[0] ?? 0;
  return `${t.slice(1, 1 + n).reverse().join(" ")}\n`;
}

/** Pairs of numbers until the end of the input. Print each pair's sum on its own line. */
export function ioPairSums(input: string): string {
  const t = tokens(input).map(Number);
  const out: string[] = [];
  for (let i = 0; i + 1 < t.length; i += 2) out.push(String(t[i]! + t[i + 1]!));
  return out.length ? `${out.join("\n")}\n` : "";
}

/** r and c, then an r by c grid. Print the grid turned on its side (c lines of r numbers). */
export function ioTranspose(input: string): string {
  const t = tokens(input).map(Number);
  const r = t[0] ?? 0;
  const c = t[1] ?? 0;
  if (r === 0 || c === 0) return "";
  const out: string[] = [];
  for (let j = 0; j < c; j++) {
    const row: number[] = [];
    for (let i = 0; i < r; i++) row.push(t[2 + i * c + j]!);
    out.push(row.join(" "));
  }
  return `${out.join("\n")}\n`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const FOUNDATION_REFERENCES: Record<string, (...args: any[]) => unknown> = {
  "has-duplicate": hasDuplicate,
  "count-above-average": countAboveAverage,
  "first-repeat": firstRepeat,
  "smallest-missing-positive": smallestMissingPositive,
  "to-binary": toBinary,
  "count-ones": countOnes,
  "bits-to-flip": bitsToFlip,
  "total-ones": totalOnes,
  "sum-array": sumArray,
  "count-evens": countEvens,
  "reverse-array": reverseArray,
  "rotate-right": rotateRight,
};

export const FOUNDATION_IO_REFERENCES: Record<string, (input: string) => string> = {
  "io-sum-max": ioSumMax,
  "io-reverse-print": ioReversePrint,
  "io-pair-sums": ioPairSums,
  "io-transpose": ioTranspose,
};
