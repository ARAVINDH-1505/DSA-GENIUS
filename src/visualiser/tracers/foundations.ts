/**
 * Tracers for Group 1 (Foundations), Stage 5a lessons.
 * The points match the @viz markers in content/lessons/01-foundations/.../code/.
 */
import type { VisualState } from "@/lib/visualLanguage";
import type { ArrayScene, Recorder, TracerDef } from "../core/types";
import { parseIntArray } from "./parse";

const list = (v: number[]) => `[${v.join(", ")}]`;

function scene(values: number[], marks: Partial<Record<number, VisualState>> = {}, pointers: ArrayScene["pointers"] = [], ranges: ArrayScene["ranges"] = []): ArrayScene {
  return { kind: "array", values: [...values], marks: { ...marks }, pointers: [...pointers], ranges: ranges.map((r) => ({ ...r })) };
}

const DUP_LIMITS = { maxItems: 20, min: -999, max: 999, allowEmpty: true };
const DUP_SAMPLES = [
  { label: "Has a repeat", input: "4, 9, 2, 7, 5, 1, 8, 9" },
  { label: "No repeat", input: "3, 1, 4, 5, 9, 2" },
  { label: "Repeat at the start", input: "6, 6, 1, 2" },
  { label: "Negative", input: "-3, 5, -3" },
  { label: "One value", input: "7" },
  { label: "Empty", input: "" },
];

// ---------- Has a repeat? Brute force: every pair ----------

export const dupPairsTracer: TracerDef<number[]> = {
  id: "dup-pairs",
  title: "Check every pair",
  view: "array",
  points: ["outer", "inner", "compare", "found", "none"],
  complexity: { time: "O(n²)", space: "O(1)" },
  spaceLabel: "variables (i, j)",
  inputLabel: "Numbers",
  inputHelp: "Type up to 20 whole numbers, separated by commas.",
  samples: DUP_SAMPLES,
  parse: (t) => parseIntArray(t, DUP_LIMITS),
  run(nums: number[], rec: Recorder) {
    const n = nums.length;
    rec.setSpace(2);
    for (let i = 0; i < n; i++) {
      rec.emit({
        point: "outer",
        caption: `Now i is ${i}. We will compare nums[${i}] = ${nums[i]} with every value to its right.`,
        changed: `i moved to ${i}.`,
        scene: scene(nums, { [i]: "pointer" }, [{ name: "i", index: i }]),
        vars: [{ name: "i", value: String(i) }],
        callStack: [],
      });
      for (let j = i + 1; j < n; j++) {
        const ptr = [
          { name: "i", index: i },
          { name: "j", index: j },
        ];
        rec.emit({
          point: "inner",
          caption: `Now j is ${j}.`,
          changed: `j moved to ${j}.`,
          scene: scene(nums, { [i]: "pointer", [j]: "pointer" }, ptr),
          vars: [
            { name: "i", value: String(i) },
            { name: "j", value: String(j) },
          ],
          callStack: [],
        });
        rec.count(1);
        const same = nums[i] === nums[j];
        rec.emit({
          point: "compare",
          caption: same
            ? `We compare ${nums[i]} with ${nums[j]}. They are equal!`
            : `We compare ${nums[i]} with ${nums[j]}. They are different, so we keep looking.`,
          changed: "Nothing changed.",
          scene: scene(nums, { [i]: "compare", [j]: "compare" }, ptr),
          vars: [
            { name: "i", value: String(i) },
            { name: "j", value: String(j) },
          ],
          callStack: [],
        });
        if (same) {
          rec.emit({
            point: "found",
            caption: `The value ${nums[i]} appears at index ${i} and index ${j}, so the answer is true. We stop early.`,
            changed: "We return true.",
            scene: scene(nums, { [i]: "done", [j]: "done" }, ptr),
            vars: [{ name: "answer", value: "true" }],
            callStack: [],
          });
          return true;
        }
      }
    }
    rec.emit({
      point: "none",
      caption: n < 2 ? `With ${n} value${n === 1 ? "" : "s"} there is no pair to compare, so the answer is false.` : `We compared all ${(n * (n - 1)) / 2} pairs and found no equal values. The answer is false.`,
      changed: "We return false.",
      scene: scene(nums, Object.fromEntries(nums.map((_, k) => [k, "skipped" as VisualState]))),
      vars: [{ name: "answer", value: "false" }],
      callStack: [],
    });
    return false;
  },
};

// ---------- Has a repeat? Sort, then check neighbours ----------

export const dupSortTracer: TracerDef<number[]> = {
  id: "dup-sort",
  title: "Sort, then check neighbours",
  view: "array",
  points: ["sort", "loop", "compare", "found", "none"],
  complexity: { time: "O(n log n)", space: "O(n)" },
  spaceLabel: "values in the sorted copy",
  inputLabel: "Numbers",
  inputHelp: "Type up to 20 whole numbers, separated by commas.",
  samples: DUP_SAMPLES,
  parse: (t) => parseIntArray(t, DUP_LIMITS),
  run(nums: number[], rec: Recorder) {
    const n = nums.length;
    const ordered = [...nums].sort((a, b) => a - b);
    // A good sort takes about n × log2(n) comparisons. This is an estimate for teaching.
    const sortCost = n > 1 ? Math.ceil(n * Math.log2(n)) : 0;
    rec.count(sortCost);
    rec.setSpace(n);
    rec.emit({
      point: "sort",
      caption:
        n > 1
          ? `We sort a copy: ${list(ordered)}. Now equal values sit next to each other. Sorting costs about n × log n steps, so we add about ${sortCost} steps.`
          : `We sort a copy of the list. With ${n} value${n === 1 ? "" : "s"}, it stays the same.`,
      changed: "The copy is now sorted.",
      scene: scene(ordered),
      vars: [{ name: "ordered", value: list(ordered) }],
      callStack: [],
    });
    for (let i = 1; i < n; i++) {
      rec.emit({
        point: "loop",
        caption: `Now i is ${i}. We look at ${ordered[i]} and its left neighbour, ${ordered[i - 1]}.`,
        changed: `i moved to ${i}.`,
        scene: scene(ordered, { [i - 1]: "pointer", [i]: "pointer" }, [{ name: "i", index: i }]),
        vars: [{ name: "i", value: String(i) }],
        callStack: [],
      });
      rec.count(1);
      const same = ordered[i] === ordered[i - 1];
      rec.emit({
        point: "compare",
        caption: same ? `${ordered[i]} equals its neighbour ${ordered[i - 1]}.` : `${ordered[i]} is not equal to ${ordered[i - 1]}, so we move on.`,
        changed: "Nothing changed.",
        scene: scene(ordered, { [i - 1]: "compare", [i]: "compare" }, [{ name: "i", index: i }]),
        vars: [{ name: "i", value: String(i) }],
        callStack: [],
      });
      if (same) {
        rec.emit({
          point: "found",
          caption: `The value ${ordered[i]} appears twice, so the answer is true.`,
          changed: "We return true.",
          scene: scene(ordered, { [i - 1]: "done", [i]: "done" }, [{ name: "i", index: i }]),
          vars: [{ name: "answer", value: "true" }],
          callStack: [],
        });
        return true;
      }
    }
    rec.emit({
      point: "none",
      caption: n < 2 ? "There is no pair of neighbours, so the answer is false." : `No two neighbours are equal, so no value repeats. The answer is false.`,
      changed: "We return false.",
      scene: scene(ordered, Object.fromEntries(ordered.map((_, k) => [k, "skipped" as VisualState]))),
      vars: [{ name: "answer", value: "false" }],
      callStack: [],
    });
    return false;
  },
};

// ---------- How a computer stores data: whole number to binary ----------

export const toBinaryTracer: TracerDef<number> = {
  id: "to-binary",
  title: "Decimal to binary",
  view: "array",
  points: ["zero", "start", "loop", "remainder", "halve", "reverse", "done"],
  complexity: { time: "O(log n)", space: "O(log n)" },
  spaceLabel: "binary digits stored",
  inputLabel: "A whole number (0 or more)",
  inputHelp: "Type one whole number from 0 to 1000000.",
  samples: [
    { label: "13", input: "13" },
    { label: "10", input: "10" },
    { label: "255", input: "255" },
    { label: "16", input: "16" },
    { label: "1", input: "1" },
    { label: "0", input: "0" },
  ],
  parse(text) {
    const t = text.trim();
    if (!/^\d+$/.test(t)) return { ok: false, error: "Please type one whole number, 0 or more, with no other characters." };
    const v = Number(t);
    if (v > 1000000) return { ok: false, error: "Please use a number up to 1000000, so the picture stays readable." };
    return { ok: true, value: v };
  },
  run(n0: number, rec: Recorder) {
    if (n0 === 0) {
      rec.emit({ point: "zero", caption: "The number is 0. Its binary form is just the digit 0.", changed: "We return [0].", scene: scene([0], { 0: "done" }), vars: [{ name: "n", value: "0" }], callStack: [] });
      rec.emit({ point: "done", caption: "0 in binary is 0.", changed: "We return [0].", scene: scene([0], { 0: "done" }), vars: [{ name: "answer", value: "[0]" }], callStack: [] });
      return [0];
    }
    let n = n0;
    const digits: number[] = [];
    rec.emit({
      point: "start",
      caption: `We want ${n0} in base 2. We will divide by 2 again and again, and keep each remainder.`,
      changed: "digits starts as an empty list.",
      scene: scene([]),
      vars: [{ name: "n", value: String(n) }, { name: "digits", value: "[]" }],
      callStack: [],
    });
    while (n > 0) {
      rec.emit({ point: "loop", caption: `n is ${n}, which is more than 0, so we go on.`, changed: "Nothing changed.", scene: scene(digits), vars: [{ name: "n", value: String(n) }, { name: "digits", value: list(digits) }], callStack: [] });
      const r = n % 2;
      rec.count(2); // one remainder and one division
      digits.push(r);
      rec.setSpace(digits.length);
      rec.emit({
        point: "remainder",
        caption: `${n} ÷ 2 leaves remainder ${r}. ${r === 1 ? `${n} is odd` : `${n} is even`}, so this binary digit is ${r}.`,
        changed: `${r} was added to digits.`,
        scene: scene(digits, { [digits.length - 1]: "changed" }),
        vars: [{ name: "n", value: String(n) }, { name: "n % 2", value: String(r) }, { name: "digits", value: list(digits) }],
        callStack: [],
      });
      const old = n;
      n = Math.floor(n / 2);
      rec.emit({
        point: "halve",
        caption: `We divide ${old} by 2 and drop the remainder. n becomes ${n}.`,
        changed: `n changed from ${old} to ${n}.`,
        scene: scene(digits),
        vars: [{ name: "n", value: String(n) }, { name: "digits", value: list(digits) }],
        callStack: [],
      });
    }
    rec.emit({
      point: "loop",
      caption: "n is now 0, so the loop stops.",
      changed: "Nothing changed.",
      scene: scene(digits),
      vars: [{ name: "n", value: "0" }, { name: "digits", value: list(digits) }],
      callStack: [],
    });
    digits.reverse();
    rec.emit({
      point: "reverse",
      caption: "The first remainder is the last binary digit (the ones place). So we reverse the list to read it from the left.",
      changed: `digits is now ${list(digits)}.`,
      scene: scene(digits, Object.fromEntries(digits.map((_, k) => [k, "changed" as VisualState]))),
      vars: [{ name: "digits", value: list(digits) }],
      callStack: [],
    });
    rec.emit({
      point: "done",
      caption: `${n0} in binary is ${digits.join("")}.`,
      changed: `We return ${list(digits)}.`,
      scene: scene(digits, Object.fromEntries(digits.map((_, k) => [k, "done" as VisualState]))),
      vars: [{ name: "answer", value: digits.join("") }],
      callStack: [],
    });
    return digits;
  },
};

// ---------- C, Java, and Python side by side: sum of a list ----------

export const sumArrayTracer: TracerDef<number[]> = {
  id: "sum-array",
  title: "Add up a list",
  view: "array",
  points: ["start", "loop", "add", "done"],
  complexity: { time: "O(n)", space: "O(1)" },
  spaceLabel: "variables (total, x)",
  inputLabel: "Numbers",
  inputHelp: "Type up to 20 whole numbers, separated by commas.",
  samples: [
    { label: "Small", input: "4, 7, 1, 3" },
    { label: "With negatives", input: "5, -2, 8, -6" },
    { label: "Same values", input: "2, 2, 2, 2" },
    { label: "One value", input: "9" },
    { label: "Empty", input: "" },
  ],
  parse: (t) => parseIntArray(t, { maxItems: 20, min: -999, max: 999, allowEmpty: true }),
  run(nums: number[], rec: Recorder) {
    let total = 0;
    rec.setSpace(1);
    rec.emit({ point: "start", caption: "We start with total = 0, because we have added nothing yet.", changed: "total is set to 0.", scene: scene(nums), vars: [{ name: "total", value: "0" }], callStack: [] });
    nums.forEach((x, i) => {
      rec.setSpace(2);
      rec.emit({
        point: "loop",
        caption: `The loop gives us the next item, x = ${x}.`,
        changed: `x is now ${x}.`,
        scene: scene(nums, { [i]: "compare" }, [{ name: "x", index: i }], i > 0 ? [{ from: 0, to: i - 1, label: `total = ${total}`, state: "done" }] : []),
        vars: [{ name: "x", value: String(x) }, { name: "total", value: String(total) }],
        callStack: [],
      });
      const old = total;
      total += x;
      rec.count(1);
      rec.emit({
        point: "add",
        caption: `We add it: ${old} + ${x} = ${total}.`,
        changed: `total changed from ${old} to ${total}.`,
        scene: scene(nums, { [i]: "changed" }, [{ name: "x", index: i }], [{ from: 0, to: i, label: `total = ${total}`, state: "done" }]),
        vars: [{ name: "x", value: String(x) }, { name: "total", value: String(total) }],
        callStack: [],
      });
    });
    rec.emit({
      point: "done",
      caption: nums.length === 0 ? "The list is empty, so the loop never runs. The total stays 0." : `Every item has been added. The total is ${total}.`,
      changed: `We return ${total}.`,
      scene: scene(nums, Object.fromEntries(nums.map((_, k) => [k, "done" as VisualState])), [], nums.length ? [{ from: 0, to: nums.length - 1, label: `total = ${total}`, state: "done" }] : []),
      vars: [{ name: "total", value: String(total) }],
      callStack: [],
    });
    return total;
  },
};

// ---------- Input and output: read n numbers, print the sum and the largest ----------

type IoInput = { text: string; tokens: number[] };

export const ioSumMaxTracer: TracerDef<IoInput> = {
  id: "io-sum-max",
  title: "Read numbers, print sum and largest",
  view: "array",
  multiline: true,
  points: ["read", "count", "loop", "take", "add", "compare", "print-sum", "print-max"],
  complexity: { time: "O(n)", space: "O(n)" },
  spaceLabel: "words read into memory",
  inputLabel: "Input text",
  inputHelp: "First line: how many numbers (n). Next line: the n numbers. Up to 15 numbers.",
  samples: [
    { label: "Five numbers", input: "5\n3 9 -2 7 1" },
    { label: "On many lines", input: "3\n10\n20\n30" },
    { label: "Negative", input: "3\n-5 -1 -9" },
    { label: "One number", input: "1\n42" },
    { label: "Zero numbers", input: "0" },
  ],
  parse(text) {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length === 0) return { ok: false, error: "The input is empty. The first number should say how many numbers follow." };
    for (let k = 0; k < words.length; k++) {
      if (!/^-?\d+$/.test(words[k]!)) return { ok: false, error: `Word ${k + 1} ("${words[k]}") is not a whole number.` };
    }
    const tokens = words.map(Number);
    const n = tokens[0]!;
    if (n < 0) return { ok: false, error: "The first number (how many numbers follow) cannot be negative." };
    if (n > 15) return { ok: false, error: "Please use at most 15 numbers, so the picture stays readable." };
    if (tokens.length - 1 < n) return { ok: false, error: `The first number says ${n}, but only ${tokens.length - 1} number${tokens.length === 2 ? "" : "s"} follow.` };
    if (tokens.some((v) => Math.abs(v) > 999999)) return { ok: false, error: "Please keep each number between -999999 and 999999." };
    return { ok: true, value: { text, tokens } };
  },
  run({ tokens }: IoInput, rec: Recorder) {
    const printed: string[] = [];
    const vars = (extra: { name: string; value: string }[]) => [...extra, { name: "printed", value: printed.length ? printed.join(" / ") : "(nothing yet)" }];
    rec.setSpace(tokens.length);
    rec.emit({
      point: "read",
      caption: `We read the whole input at once and split it into ${tokens.length} word${tokens.length === 1 ? "" : "s"}. Line breaks do not matter after splitting.`,
      changed: "data now holds every word of the input.",
      scene: scene(tokens),
      vars: vars([{ name: "data", value: list(tokens) }]),
      callStack: [],
    });
    const n = tokens[0]!;
    rec.emit({
      point: "count",
      caption: `The first word says how many numbers follow: n = ${n}.`,
      changed: `n is set to ${n}.`,
      scene: scene(tokens, { 0: "special" }, [{ name: "read", index: 0 }]),
      vars: vars([{ name: "n", value: String(n) }]),
      callStack: [],
    });
    let total = 0;
    let biggest: number | null = null;
    for (let i = 1; i <= n; i++) {
      rec.emit({ point: "loop", caption: `Number ${i} of ${n}.`, changed: `i moved to ${i}.`, scene: scene(tokens, { 0: "special", [i]: "pointer" }, [{ name: "read", index: i }]), vars: vars([{ name: "i", value: String(i) }, { name: "total", value: String(total) }, { name: "biggest", value: biggest === null ? "none" : String(biggest) }]), callStack: [] });
      const x = tokens[i]!;
      rec.emit({ point: "take", caption: `We turn the word "${x}" into the number ${x}.`, changed: `x is now ${x}.`, scene: scene(tokens, { 0: "special", [i]: "compare" }, [{ name: "read", index: i }]), vars: vars([{ name: "x", value: String(x) }, { name: "total", value: String(total) }]), callStack: [] });
      const old = total;
      total += x;
      rec.count(1);
      rec.emit({ point: "add", caption: `We add it: ${old} + ${x} = ${total}.`, changed: `total changed from ${old} to ${total}.`, scene: scene(tokens, { 0: "special", [i]: "changed" }, [{ name: "read", index: i }]), vars: vars([{ name: "x", value: String(x) }, { name: "total", value: String(total) }]), callStack: [] });
      rec.count(1);
      const before = biggest;
      if (biggest === null || x > biggest) biggest = x;
      rec.emit({
        point: "compare",
        caption: before === null ? `This is the first number, so it is the biggest so far: ${x}.` : x > before ? `${x} is bigger than ${before}, so biggest becomes ${x}.` : `${x} is not bigger than ${before}, so biggest stays ${before}.`,
        changed: before === biggest ? "Nothing changed." : `biggest changed to ${biggest}.`,
        scene: scene(tokens, { 0: "special", [i]: before !== biggest ? "done" : "compare" }, [{ name: "read", index: i }]),
        vars: vars([{ name: "total", value: String(total) }, { name: "biggest", value: String(biggest) }]),
        callStack: [],
      });
    }
    printed.push(String(total));
    rec.emit({ point: "print-sum", caption: `We print the sum on the first line: ${total}.`, changed: `"${total}" was printed.`, scene: scene(tokens, { 0: "special" }), vars: vars([{ name: "total", value: String(total) }]), callStack: [] });
    const last = biggest === null ? "empty" : String(biggest);
    printed.push(last);
    rec.emit({
      point: "print-max",
      caption: biggest === null ? `There were no numbers, so we print the word "empty" on the second line.` : `We print the biggest number on the second line: ${biggest}.`,
      changed: `"${last}" was printed.`,
      scene: scene(tokens, Object.fromEntries(tokens.map((_, k) => [k, k === 0 ? "special" : ("done" as VisualState)]))),
      vars: vars([]),
      callStack: [],
    });
    return `${printed.join("\n")}\n`;
  },
};
