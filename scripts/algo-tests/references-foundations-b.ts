/**
 * Reference answers for Group 1 (Foundations), Stage 5b lessons:
 * loops, functions, memory, pointers and references.
 * Each fast reference has a slow, obviously correct brute-force partner,
 * checked against it in tests/references.test.ts.
 */

// ---------- Loops ----------

export function firstAbove(nums: number[], limit: number): number {
  return nums.findIndex((x) => x > limit);
}
export function firstAboveBrute(nums: number[], limit: number): number {
  for (let i = 0; i < nums.length; i++) if (nums[i]! > limit) return i;
  return -1;
}

export function digitSum(n: number): number {
  return String(Math.abs(n))
    .split("")
    .reduce((s, d) => s + Number(d), 0);
}
export function digitSumBrute(n: number): number {
  let m = Math.abs(n);
  let t = 0;
  while (m > 0) {
    t += m % 10;
    m = Math.floor(m / 10);
  }
  return t;
}

export function longestRun(nums: number[]): number {
  let best = 0;
  let cur = 0;
  for (let i = 0; i < nums.length; i++) {
    cur = i > 0 && nums[i] === nums[i - 1] ? cur + 1 : 1;
    best = Math.max(best, cur);
  }
  return best;
}
export function longestRunBrute(nums: number[]): number {
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    let j = i;
    while (j < nums.length && nums[j] === nums[i]) j++;
    best = Math.max(best, j - i);
  }
  return best;
}

export function collatzSteps(n: number): number {
  let x = n;
  let s = 0;
  while (x !== 1) {
    x = x % 2 === 0 ? x / 2 : 3 * x + 1;
    s++;
  }
  return s;
}
/** The same rule in BigInt, so it can never lose precision. */
export function collatzStepsBrute(n: number): number {
  let x = BigInt(n);
  let s = 0;
  while (x !== 1n) {
    x = x % 2n === 0n ? x / 2n : 3n * x + 1n;
    s++;
  }
  return s;
}

// ---------- Functions ----------

export function isPalindromeNumber(x: number): boolean {
  if (x < 0) return false;
  const s = String(x);
  return s === s.split("").reverse().join("");
}
export function countPalindromes(nums: number[]): number {
  return nums.filter(isPalindromeNumber).length;
}
export function countPalindromesBrute(nums: number[]): number {
  let c = 0;
  for (const x of nums) {
    if (x < 0) continue;
    let m = x;
    let back = 0;
    while (m > 0) {
      back = back * 10 + (m % 10);
      m = Math.floor(m / 10);
    }
    if (back === x) c++;
  }
  return c;
}

export function clampAll(nums: number[], lo: number, hi: number): number[] {
  return nums.map((x) => Math.min(Math.max(x, lo), hi));
}
export function clampAllBrute(nums: number[], lo: number, hi: number): number[] {
  return nums.map((x) => (x < lo ? lo : x > hi ? hi : x));
}

export function digitalRoot(n: number): number {
  return n === 0 ? 0 : 1 + ((n - 1) % 9);
}
export function digitalRootBrute(n: number): number {
  let x = n;
  while (x >= 10) x = digitSumBrute(x);
  return x;
}

export function nextPalindrome(n: number): number {
  // Build from the left half: mirror it, and if that is not bigger than n, add 1 to the half and mirror again.
  const s = String(n + 1);
  const len = s.length;
  const half = s.slice(0, Math.ceil(len / 2));
  const mirror = (h: string) => Number(h + h.slice(0, len - h.length).split("").reverse().join(""));
  const first = mirror(half);
  if (first > n) return first;
  const bumped = String(Number(half) + 1);
  if (bumped.length > half.length) return Number(`1${"0".repeat(len - 1)}1`); // 999 → 1001
  return mirror(bumped);
}
export function nextPalindromeBrute(n: number): number {
  let c = n + 1;
  while (!isPalindromeNumber(c)) c++;
  return c;
}

// ---------- Memory ----------

export function buildSquares(n: number): number[] {
  return Array.from({ length: Math.max(n, 0) }, (_, i) => (i + 1) * (i + 1));
}
export function buildSquaresBrute(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i++) out.push(i * i);
  return out;
}

export function runningTotals(nums: number[]): number[] {
  let t = 0;
  return nums.map((x) => (t += x));
}
export function runningTotalsBrute(nums: number[]): number[] {
  return nums.map((_, i) => nums.slice(0, i + 1).reduce((a, b) => a + b, 0));
}

export function removeValue(nums: number[], val: number): number[] {
  return nums.filter((x) => x !== val);
}
export function removeValueBrute(nums: number[], val: number): number[] {
  const a = [...nums];
  for (let i = a.length - 1; i >= 0; i--) if (a[i] === val) a.splice(i, 1);
  return a;
}

/** Copies when pushing n items into an array that starts at capacity 1 and doubles when full. */
export function copiesWhenGrowing(n: number): number {
  let copies = 0;
  for (let c = 1; c < n; c *= 2) copies += c;
  return copies;
}
export function copiesWhenGrowingBrute(n: number): number {
  let size = 0;
  let cap = 1;
  let copies = 0;
  for (let k = 0; k < n; k++) {
    if (size === cap) {
      copies += size;
      cap *= 2;
    }
    size++;
  }
  return copies;
}

// ---------- Pointers and references ----------

export function moveZeros(nums: number[]): number[] {
  const nz = nums.filter((x) => x !== 0);
  return [...nz, ...new Array(nums.length - nz.length).fill(0)];
}
export function moveZerosBrute(nums: number[]): number[] {
  const a = [...nums];
  // Bubble each zero to the end, one neighbour swap at a time.
  for (let pass = 0; pass < a.length; pass++) {
    for (let i = 0; i + 1 < a.length; i++) if (a[i] === 0 && a[i + 1] !== 0) [a[i], a[i + 1]] = [a[i + 1]!, a[i]!];
  }
  return a;
}

export function minMax(nums: number[]): number[] {
  if (nums.length === 0) return [];
  let lo = Infinity;
  let hi = -Infinity;
  for (const x of nums) {
    if (x < lo) lo = x;
    if (x > hi) hi = x;
  }
  return [lo, hi];
}
export function minMaxBrute(nums: number[]): number[] {
  if (nums.length === 0) return [];
  const s = [...nums].sort((a, b) => a - b);
  return [s[0]!, s[s.length - 1]!];
}

export function removeDuplicatesSorted(nums: number[]): number[] {
  return nums.filter((x, i) => i === 0 || x !== nums[i - 1]);
}
export function removeDuplicatesSortedBrute(nums: number[]): number[] {
  return [...new Set(nums)].sort((a, b) => a - b);
}

export function sortColours(nums: number[]): number[] {
  const count = [0, 0, 0];
  for (const x of nums) count[x]!++;
  return [...new Array(count[0]).fill(0), ...new Array(count[1]).fill(1), ...new Array(count[2]).fill(2)];
}
export function sortColoursBrute(nums: number[]): number[] {
  return [...nums].sort((a, b) => a - b);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const FOUNDATION_B_REFERENCES: Record<string, (...args: any[]) => unknown> = {
  "first-above": firstAbove,
  "digit-sum": digitSum,
  "longest-run": longestRun,
  "collatz-steps": collatzSteps,
  "count-palindromes": countPalindromes,
  "clamp-all": clampAll,
  "digital-root": digitalRoot,
  "next-palindrome": nextPalindrome,
  "build-squares": buildSquares,
  "running-totals": runningTotals,
  "remove-value": removeValue,
  "copies-when-growing": copiesWhenGrowing,
  "move-zeros": moveZeros,
  "min-max": minMax,
  "remove-duplicates-sorted": removeDuplicatesSorted,
  "sort-colours": sortColours,
};
