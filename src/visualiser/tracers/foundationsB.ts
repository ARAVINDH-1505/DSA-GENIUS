/**
 * Tracers for Group 1 (Foundations), Stage 5b lessons: loops, functions, memory, pointers.
 * The points match the @viz markers in content/lessons/01-foundations/.../code/.
 */
import type { VisualState } from "@/lib/visualLanguage";
import type { ArrayScene, ParseResult, Recorder, TracerDef } from "../core/types";
import { parseIntArray } from "./parse";

const list = (v: number[]) => `[${v.join(", ")}]`;

function scene(values: number[], marks: Partial<Record<number, VisualState>> = {}, pointers: ArrayScene["pointers"] = [], ranges: ArrayScene["ranges"] = []): ArrayScene {
  return { kind: "array", values: [...values], marks: { ...marks }, pointers: [...pointers], ranges: ranges.map((r) => ({ ...r })) };
}

const ARRAY_LIMITS = { maxItems: 20, min: -999, max: 999, allowEmpty: true };

// ---------- Loops: first value above a limit ----------

type ArrayAndLimit = { nums: number[]; limit: number };

/** Parses "3, 8, 2, 9; 5": the numbers, a semicolon, then the limit. */
function parseArrayAndLimit(text: string): ParseResult<ArrayAndLimit> {
  const parts = text.split(";");
  if (parts.length !== 2) return { ok: false, error: "Type the numbers, then a semicolon (;), then the limit. For example: 3, 8, 2, 9; 5" };
  const nums = parseIntArray(parts[0]!, ARRAY_LIMITS);
  if (!nums.ok) return nums;
  const t = parts[1]!.trim();
  if (!/^-?\d+$/.test(t)) return { ok: false, error: `The limit ("${t}") must be one whole number.` };
  const limit = Number(t);
  if (Math.abs(limit) > 999) return { ok: false, error: "Please keep the limit between -999 and 999." };
  return { ok: true, value: { nums: nums.value, limit } };
}

export const firstAboveTracer: TracerDef<ArrayAndLimit> = {
  id: "first-above",
  title: "First value above a limit",
  view: "array",
  points: ["init", "condition", "check", "found", "update", "none"],
  complexity: { time: "O(n)", space: "O(1)" },
  spaceLabel: "variables (i)",
  inputLabel: "Numbers; limit",
  inputHelp: "Type up to 20 whole numbers, then a semicolon, then the limit. For example: 3, 8, 2, 9; 5",
  samples: [
    { label: "Found early", input: "3, 8, 2, 9; 5" },
    { label: "Not found", input: "1, 2, 3; 10" },
    { label: "Equal is not bigger", input: "5, 5, 6; 5" },
    { label: "Negative", input: "-5, -3, -1; -4" },
    { label: "Empty list", input: "; 0" },
  ],
  parse: parseArrayAndLimit,
  run({ nums, limit }: ArrayAndLimit, rec: Recorder) {
    const n = nums.length;
    const v = (i: number) => [
      { name: "i", value: String(i) },
      { name: "limit", value: String(limit) },
    ];
    let i = 0;
    rec.setSpace(1);
    rec.emit({ point: "init", caption: "Start value: i = 0, the first index.", changed: "i is set to 0.", scene: scene(nums, {}, n ? [{ name: "i", index: 0 }] : []), vars: v(0), callStack: [] });
    for (;;) {
      rec.count(1);
      const more = i < n;
      rec.emit({
        point: "condition",
        caption: more ? `Condition: is ${i} < ${n}? Yes, so the loop runs again.` : `Condition: is ${i} < ${n}? No, so the loop stops.`,
        changed: "Nothing changed.",
        scene: scene(nums, more ? { [i]: "pointer" } : {}, more ? [{ name: "i", index: i }] : []),
        vars: v(i),
        callStack: [],
      });
      if (!more) break;
      rec.count(1);
      const big = nums[i]! > limit;
      rec.emit({
        point: "check",
        caption: big ? `Is ${nums[i]} > ${limit}? Yes!` : `Is ${nums[i]} > ${limit}? No.`,
        changed: "Nothing changed.",
        scene: scene(nums, { [i]: "compare" }, [{ name: "i", index: i }]),
        vars: v(i),
        callStack: [],
      });
      if (big) {
        rec.emit({
          point: "found",
          caption: `We return ${i} at once. The loop stops early, so the values after it are never checked.`,
          changed: `We return ${i}.`,
          scene: scene(nums, { ...Object.fromEntries(nums.map((_, k) => [k, k > i ? "skipped" : "normal"])), [i]: "done" }, [{ name: "i", index: i }]),
          vars: v(i),
          callStack: [],
        });
        return i;
      }
      i++;
      rec.emit({ point: "update", caption: `Update: i goes up by 1, to ${i}.`, changed: `i changed from ${i - 1} to ${i}.`, scene: scene(nums, {}, i < n ? [{ name: "i", index: i }] : []), vars: v(i), callStack: [] });
    }
    rec.emit({
      point: "none",
      caption: n === 0 ? "The list is empty, so the loop body never ran. We return -1." : `No value is bigger than ${limit}, so after the loop we return -1.`,
      changed: "We return -1.",
      scene: scene(nums, Object.fromEntries(nums.map((_, k) => [k, "skipped" as VisualState]))),
      vars: v(i),
      callStack: [],
    });
    return -1;
  },
};

// ---------- Functions: count palindromes with a helper ----------

export const countPalindromesTracer: TracerDef<number[]> = {
  id: "count-palindromes",
  title: "Count palindromes with a helper",
  view: "array",
  points: ["loop", "ask", "call", "negative", "reverse", "compare", "count", "done"],
  complexity: { time: "O(n × d)", space: "O(1)" },
  spaceLabel: "stack frames",
  inputLabel: "Numbers",
  inputHelp: "Type up to 12 whole numbers, separated by commas.",
  samples: [
    { label: "Mixed", input: "121, 12, 7, 1331, 10" },
    { label: "Negative", input: "-121, 121" },
    { label: "Ends in 0", input: "10, 100, 0" },
    { label: "One value", input: "44" },
    { label: "Empty", input: "" },
  ],
  parse: (t) => parseIntArray(t, { maxItems: 12, min: -999999, max: 999999, allowEmpty: true }),
  run(nums: number[], rec: Recorder) {
    let count = 0;
    const main = { fn: "countPalindromes", detail: `count = 0` };
    const frames = (helper?: string) => [{ ...main, detail: `count = ${count}` }, ...(helper ? [{ fn: "isPalindrome", detail: helper }] : [])];
    const done: Partial<Record<number, VisualState>> = {};
    rec.setSpace(1);
    nums.forEach((x, i) => {
      rec.emit({ point: "loop", caption: `The main function looks at ${x}.`, changed: `x is now ${x}.`, scene: scene(nums, { ...done, [i]: "pointer" }, [{ name: "x", index: i }]), vars: [{ name: "x", value: String(x) }, { name: "count", value: String(count) }], callStack: frames() });
      rec.emit({ point: "ask", caption: `It calls the helper isPalindrome(${x}) and waits for the answer.`, changed: "A new call starts.", scene: scene(nums, { ...done, [i]: "compare" }, [{ name: "x", index: i }]), vars: [{ name: "x", value: String(x) }], callStack: frames() });
      rec.setSpace(2);
      rec.emit({ point: "call", caption: `A new stack frame for isPalindrome(${x}) goes on top of the call stack.`, changed: "The helper's frame was added.", scene: scene(nums, { ...done, [i]: "compare" }, [{ name: "x", index: i }]), vars: [{ name: "x (helper)", value: String(x) }], callStack: frames(`x = ${x}`) });
      let yes: boolean;
      if (x < 0) {
        rec.count(1);
        rec.emit({ point: "negative", caption: `${x} is negative. A minus sign is only on the left, so it can never match. The helper returns false.`, changed: "The helper returns false.", scene: scene(nums, { ...done, [i]: "skipped" }, [{ name: "x", index: i }]), vars: [{ name: "x (helper)", value: String(x) }], callStack: frames(`x = ${x}`) });
        yes = false;
      } else {
        let m = x;
        let back = 0;
        while (m > 0) {
          back = back * 10 + (m % 10);
          m = Math.floor(m / 10);
          rec.count(1);
        }
        rec.emit({ point: "reverse", caption: `The helper builds ${x} backwards, one digit at a time: ${back}.`, changed: `backwards is ${back}.`, scene: scene(nums, { ...done, [i]: "compare" }, [{ name: "x", index: i }]), vars: [{ name: "original", value: String(x) }, { name: "backwards", value: String(back) }], callStack: frames(`x = ${x}`) });
        rec.count(1);
        yes = back === x;
        rec.emit({ point: "compare", caption: yes ? `${x} equals ${back}, so the helper returns true. Its frame is removed.` : `${x} is not ${back}, so the helper returns false. Its frame is removed.`, changed: `The helper returns ${yes}.`, scene: scene(nums, { ...done, [i]: yes ? "done" : "skipped" }, [{ name: "x", index: i }]), vars: [{ name: "return value", value: String(yes) }], callStack: frames(`x = ${x}`) });
      }
      rec.setSpace(1);
      done[i] = yes ? "done" : "skipped";
      if (yes) {
        count++;
        rec.emit({ point: "count", caption: `Back in the main function, the answer is true, so count becomes ${count}.`, changed: `count changed to ${count}.`, scene: scene(nums, { ...done }, [{ name: "x", index: i }]), vars: [{ name: "count", value: String(count) }], callStack: frames() });
      }
    });
    rec.emit({ point: "done", caption: `Every value was checked. ${count} of them ${count === 1 ? "is a palindrome" : "are palindromes"}.`, changed: `We return ${count}.`, scene: scene(nums, { ...done }), vars: [{ name: "count", value: String(count) }], callStack: [] });
    return count;
  },
};

// ---------- Memory: locals on the stack, array on the heap ----------

export const buildSquaresTracer: TracerDef<number> = {
  id: "build-squares",
  title: "Build squares on the heap",
  view: "array",
  points: ["alloc", "loop", "store", "done"],
  complexity: { time: "O(n)", space: "O(n)" },
  spaceLabel: "places on the heap",
  inputLabel: "n (how many squares)",
  inputHelp: "Type one whole number from 0 to 12.",
  samples: [
    { label: "5", input: "5" },
    { label: "1", input: "1" },
    { label: "0", input: "0" },
    { label: "12", input: "12" },
  ],
  parse(text) {
    const t = text.trim();
    if (!/^-?\d+$/.test(t)) return { ok: false, error: "Please type one whole number." };
    const v = Number(t);
    if (v > 12) return { ok: false, error: "Please use 12 or less, so the picture stays readable." };
    return { ok: true, value: v };
  },
  run(n: number, rec: Recorder) {
    const count = Math.max(n, 0);
    const heap = new Array<number>(count).fill(0);
    const frame = (i?: number) => [{ fn: "buildSquares", detail: `n = ${n}${i === undefined ? "" : `, i = ${i}`}` }];
    rec.setSpace(count);
    rec.emit({
      point: "alloc",
      caption: count === 0 ? "n is 0 or less, so we ask the heap for an empty array." : `We ask the heap for room for ${count} values. The variable squares, on the stack, only holds the address of this block.`,
      changed: `An array of ${count} places was made on the heap.`,
      scene: scene(heap),
      vars: [{ name: "n (stack)", value: String(n) }, { name: "squares (stack)", value: "address of the heap block" }],
      callStack: frame(),
    });
    for (let i = 0; i < count; i++) {
      rec.emit({ point: "loop", caption: `The loop variable i is ${i}. It lives in this call's stack frame.`, changed: `i is now ${i}.`, scene: scene(heap, { [i]: "pointer" }, [{ name: "i", index: i }]), vars: [{ name: "n (stack)", value: String(n) }, { name: "i (stack)", value: String(i) }], callStack: frame(i) });
      heap[i] = (i + 1) * (i + 1);
      rec.count(1);
      rec.emit({ point: "store", caption: `We store ${i + 1} × ${i + 1} = ${heap[i]} in the heap array, at index ${i}.`, changed: `squares[${i}] is now ${heap[i]}.`, scene: scene(heap, { [i]: "changed" }, [{ name: "i", index: i }]), vars: [{ name: "i (stack)", value: String(i) }, { name: `squares[${i}] (heap)`, value: String(heap[i]) }], callStack: frame(i) });
    }
    rec.emit({
      point: "done",
      caption: "We return the address. The function's stack frame (n and i) disappears, but the array stays on the heap for the caller.",
      changed: "The stack frame was removed. The heap array stays.",
      scene: scene(heap, Object.fromEntries(heap.map((_, k) => [k, "done" as VisualState]))),
      vars: [{ name: "returned", value: list(heap) }],
      callStack: [],
    });
    return heap;
  },
};

// ---------- Pointers: move zeros with read and write positions ----------

export const moveZerosTracer: TracerDef<number[]> = {
  id: "move-zeros",
  title: "Move zeros with read and write",
  view: "array",
  points: ["copy", "loop", "check", "swap", "done"],
  complexity: { time: "O(n)", space: "O(n)" },
  spaceLabel: "values in the copy",
  inputLabel: "Numbers",
  inputHelp: "Type up to 20 whole numbers, separated by commas.",
  samples: [
    { label: "Zeros inside", input: "0, 1, 0, 3, 12" },
    { label: "No zeros", input: "4, 5, 6" },
    { label: "All zeros", input: "0, 0, 0" },
    { label: "Negative", input: "-1, 0, -2, 0, 3" },
    { label: "Empty", input: "" },
  ],
  parse: (t) => parseIntArray(t, ARRAY_LIMITS),
  run(nums: number[], rec: Recorder) {
    const a = [...nums];
    let write = 0;
    rec.setSpace(a.length);
    rec.emit({ point: "copy", caption: "We copy the list first, so the caller's list does not change.", changed: "result is a copy of nums.", scene: scene(a), vars: [{ name: "write", value: "0" }], callStack: [] });
    for (let read = 0; read < a.length; read++) {
      const ptrs = [
        { name: "write", index: write },
        { name: "read", index: read },
      ];
      rec.emit({ point: "loop", caption: `read moves to index ${read}.`, changed: `read is now ${read}.`, scene: scene(a, { [read]: "pointer", [write]: "pointer" }, ptrs), vars: [{ name: "read", value: String(read) }, { name: "write", value: String(write) }], callStack: [] });
      rec.count(1);
      const nz = a[read] !== 0;
      rec.emit({ point: "check", caption: nz ? `${a[read]} is not zero, so it belongs at the write position.` : "This value is 0, so we skip it. write stays where it is.", changed: "Nothing changed.", scene: scene(a, { [read]: "compare" }, ptrs), vars: [{ name: "read", value: String(read) }, { name: "write", value: String(write) }], callStack: [] });
      if (nz) {
        const same = read === write;
        [a[write], a[read]] = [a[read]!, a[write]!];
        rec.count(1);
        rec.emit({
          point: "swap",
          caption: same
            ? `read and write point to the same place, so the swap changes nothing. write moves on to ${write + 1}.`
            : `swap gets the two places and exchanges them: ${a[write]} moves to index ${write}, and the 0 moves to index ${read}. write moves on to ${write + 1}.`,
          changed: same ? "write moved forward." : `Index ${write} and index ${read} were swapped.`,
          scene: scene(a, same ? { [write]: "done" } : { [write]: "changed", [read]: "changed" }, ptrs),
          vars: [{ name: "read", value: String(read) }, { name: "write", value: String(write + 1) }],
          callStack: [{ fn: "swap", detail: `index ${write}, index ${read}` }],
        });
        write++;
      }
    }
    rec.emit({ point: "done", caption: `Every value was read. The non-zero values are at the front, in their old order, and the zeros are at the end: ${list(a)}.`, changed: `We return ${list(a)}.`, scene: scene(a, Object.fromEntries(a.map((v, k) => [k, v === 0 ? "skipped" : "done"]))), vars: [{ name: "write", value: String(write) }], callStack: [] });
    return a;
  },
};
