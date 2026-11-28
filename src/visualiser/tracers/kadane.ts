/**
 * Tracers for the Kadane lesson: Kadane's algorithm and the brute force method.
 * The points match the @viz markers in content/lessons/02-arrays-strings/kadane/code/.
 */
import type { VisualState } from "@/lib/visualLanguage";
import type { ArrayScene, Recorder, TracerDef } from "../core/types";
import { parseIntArray } from "./parse";

const LIMITS = { maxItems: 20, min: -999, max: 999, allowEmpty: true };

const SAMPLES = [
  { label: "Classic", input: "-2, 1, -3, 4, -1, 2, 1, -5, 4" },
  { label: "All positive", input: "2, 3, 1, 4" },
  { label: "All negative", input: "-5, -2, -8" },
  { label: "Same values", input: "3, 3, 3" },
  { label: "One item", input: "7" },
  { label: "Empty", input: "" },
];

const show = (values: number[]) => `[${values.join(", ")}]`;

function scene(
  values: number[],
  marks: Partial<Record<number, VisualState>>,
  pointers: ArrayScene["pointers"],
  ranges: ArrayScene["ranges"],
): ArrayScene {
  return { kind: "array", values: [...values], marks: { ...marks }, pointers: [...pointers], ranges: ranges.map((r) => ({ ...r })) };
}

// ---------- Kadane ----------

export const kadaneTracer: TracerDef<number[]> = {
  id: "kadane",
  title: "Kadane's algorithm",
  view: "array",
  points: ["empty-check", "init", "loop", "extend", "update-best", "done"],
  complexity: { time: "O(n)", space: "O(1)" },
  spaceLabel: "variables (current, best, i)",
  inputLabel: "Numbers",
  inputHelp: "Type up to 20 whole numbers, separated by commas. Numbers can be negative.",
  samples: SAMPLES,
  parse: (text) => parseIntArray(text, LIMITS),
  run(nums: number[], rec: Recorder) {
    const n = nums.length;
    rec.count(1);
    if (n === 0) {
      rec.emit({
        point: "empty-check",
        caption: "The array is empty. There is no block, so we return 0 by our agreed rule.",
        changed: "Nothing changed.",
        scene: scene(nums, {}, [], []),
        vars: [{ name: "length", value: "0" }],
        callStack: [],
      });
      rec.emit({
        point: "done",
        caption: "The answer is 0.",
        changed: "We return 0.",
        scene: scene(nums, {}, [], []),
        vars: [{ name: "answer", value: "0" }],
        callStack: [],
      });
      return 0;
    }

    rec.emit({
      point: "empty-check",
      caption: `The array has ${n} item${n === 1 ? "" : "s"}, so it is not empty. We can start.`,
      changed: "Nothing changed yet.",
      scene: scene(nums, {}, [], []),
      vars: [{ name: "length", value: String(n) }],
      callStack: [],
    });

    let current = nums[0]!;
    let best = nums[0]!;
    let curStart = 0;
    let bestStart = 0;
    let bestEnd = 0;
    rec.setSpace(2);

    const ranges = (i: number): ArrayScene["ranges"] => [
      { from: bestStart, to: bestEnd, label: `best = ${best}`, state: "done" },
      { from: curStart, to: i, label: `current = ${current}`, state: "compare" },
    ];
    const vars = (i: number | null) => [
      ...(i === null ? [] : [{ name: "i", value: String(i) }, { name: "nums[i]", value: String(nums[i]) }]),
      { name: "current", value: String(current) },
      { name: "best", value: String(best) },
    ];

    rec.emit({
      point: "init",
      caption: `We start with the first item, ${nums[0]}. The only block so far is [${nums[0]}], so current and best are both ${nums[0]}.`,
      changed: `current and best are set to ${nums[0]}.`,
      scene: scene(nums, { 0: "compare" }, [{ name: "i", index: 0 }], ranges(0)),
      vars: vars(0),
      callStack: [],
    });

    for (let i = 1; i < n; i++) {
      const x = nums[i]!;
      rec.setSpace(3);
      rec.emit({
        point: "loop",
        caption: `Now we look at index ${i}, which holds ${x}.`,
        changed: `i moved to ${i}.`,
        scene: scene(nums, { [i]: "compare" }, [{ name: "i", index: i }], ranges(i - 1)),
        vars: vars(i),
        callStack: [],
      });

      // One addition (current + x) and one comparison (with x).
      rec.count(2);
      const old = current;
      const extended = current + x;
      let caption: string;
      if (extended >= x) {
        current = extended;
        caption = `We add ${x} to the old block: ${old} + ${x} = ${current}. This is not smaller than ${x} alone, so we keep the old block.`;
      } else {
        current = x;
        curStart = i;
        caption = `We start a new block at ${x}. The old block total, ${old}, is negative, so adding it would only make things smaller.`;
      }
      rec.emit({
        point: "extend",
        caption,
        changed: old === current ? `current stays ${current}.` : `current changed from ${old} to ${current}.`,
        scene: scene(nums, { [i]: "changed" }, [{ name: "i", index: i }], ranges(i)),
        vars: vars(i),
        callStack: [],
      });

      // One comparison (current with best).
      rec.count(1);
      if (current > best) {
        const oldBest = best;
        best = current;
        bestStart = curStart;
        bestEnd = i;
        rec.emit({
          point: "update-best",
          caption: `current (${current}) is bigger than best (${oldBest}), so best becomes ${current}.`,
          changed: `best changed from ${oldBest} to ${best}.`,
          scene: scene(nums, { [i]: "done" }, [{ name: "i", index: i }], ranges(i)),
          vars: vars(i),
          callStack: [],
        });
      } else {
        rec.emit({
          point: "update-best",
          caption: `current (${current}) is not bigger than best (${best}), so best stays ${best}.`,
          changed: "Nothing changed.",
          scene: scene(nums, { [i]: "compare" }, [{ name: "i", index: i }], ranges(i)),
          vars: vars(i),
          callStack: [],
        });
      }
    }

    const doneMarks: Partial<Record<number, VisualState>> = {};
    for (let k = 0; k < n; k++) doneMarks[k] = k >= bestStart && k <= bestEnd ? "done" : "skipped";
    rec.emit({
      point: "done",
      caption: `We checked every item. The largest block sum is ${best}, from index ${bestStart} to index ${bestEnd}: ${show(nums.slice(bestStart, bestEnd + 1))}.`,
      changed: `We return ${best}.`,
      scene: scene(nums, doneMarks, [], [{ from: bestStart, to: bestEnd, label: `answer = ${best}`, state: "done" }]),
      vars: [{ name: "best", value: String(best) }],
      callStack: [],
    });
    return best;
  },
};

// ---------- Brute force ----------

export const kadaneBruteTracer: TracerDef<number[]> = {
  id: "kadane-brute",
  title: "Brute force",
  view: "array",
  points: ["empty-check", "init", "outer", "reset", "inner", "add", "update-best", "done"],
  complexity: { time: "O(n²)", space: "O(1)" },
  spaceLabel: "variables (best, start, end, total)",
  inputLabel: "Numbers",
  inputHelp: "Type up to 20 whole numbers, separated by commas. Numbers can be negative.",
  samples: SAMPLES,
  parse: (text) => parseIntArray(text, LIMITS),
  run(nums: number[], rec: Recorder) {
    const n = nums.length;
    rec.count(1);
    if (n === 0) {
      rec.emit({
        point: "empty-check",
        caption: "The array is empty. There is no block, so we return 0 by our agreed rule.",
        changed: "Nothing changed.",
        scene: scene(nums, {}, [], []),
        vars: [{ name: "length", value: "0" }],
        callStack: [],
      });
      rec.emit({ point: "done", caption: "The answer is 0.", changed: "We return 0.", scene: scene(nums, {}, [], []), vars: [], callStack: [] });
      return 0;
    }

    let best = nums[0]!;
    let bestStart = 0;
    let bestEnd = 0;
    rec.setSpace(1);
    rec.emit({
      point: "init",
      caption: `We set best to the first item, ${best}. Then we will try every block.`,
      changed: `best is set to ${best}.`,
      scene: scene(nums, { 0: "compare" }, [], []),
      vars: [{ name: "best", value: String(best) }],
      callStack: [],
    });

    for (let start = 0; start < n; start++) {
      rec.setSpace(2);
      rec.emit({
        point: "outer",
        caption: `Now we try every block that starts at index ${start}.`,
        changed: `start moved to ${start}.`,
        scene: scene(nums, { [start]: "pointer" }, [{ name: "start", index: start }], [{ from: bestStart, to: bestEnd, label: `best = ${best}`, state: "done" }]),
        vars: [{ name: "start", value: String(start) }, { name: "best", value: String(best) }],
        callStack: [],
      });
      let total = 0;
      rec.setSpace(3);
      rec.emit({
        point: "reset",
        caption: "The block is empty for now, so total starts at 0.",
        changed: "total is set to 0.",
        scene: scene(nums, { [start]: "pointer" }, [{ name: "start", index: start }], []),
        vars: [{ name: "start", value: String(start) }, { name: "total", value: "0" }, { name: "best", value: String(best) }],
        callStack: [],
      });
      for (let end = start; end < n; end++) {
        rec.setSpace(4);
        const pointers = [
          { name: "start", index: start },
          { name: "end", index: end },
        ];
        rec.emit({
          point: "inner",
          caption: `The block grows to end at index ${end}.`,
          changed: `end moved to ${end}.`,
          // Before the first add, the block is empty, so no range is shown.
          scene: scene(nums, { [end]: "compare" }, pointers, end > start ? [{ from: start, to: end - 1, label: `total = ${total}`, state: "compare" }] : []),
          vars: [
            { name: "start", value: String(start) },
            { name: "end", value: String(end) },
            { name: "total", value: String(total) },
            { name: "best", value: String(best) },
          ],
          callStack: [],
        });
        rec.count(1);
        const oldTotal = total;
        total += nums[end]!;
        rec.emit({
          point: "add",
          caption: `We add ${nums[end]} to the total: ${oldTotal} + ${nums[end]} = ${total}.`,
          changed: `total changed from ${oldTotal} to ${total}.`,
          scene: scene(nums, { [end]: "changed" }, pointers, [{ from: start, to: end, label: `total = ${total}`, state: "compare" }]),
          vars: [
            { name: "start", value: String(start) },
            { name: "end", value: String(end) },
            { name: "total", value: String(total) },
            { name: "best", value: String(best) },
          ],
          callStack: [],
        });
        rec.count(1);
        const oldBest = best;
        if (total > best) {
          best = total;
          bestStart = start;
          bestEnd = end;
        }
        rec.emit({
          point: "update-best",
          caption:
            oldBest !== best
              ? `total (${total}) is bigger than best (${oldBest}), so best becomes ${best}.`
              : `total (${total}) is not bigger than best (${best}), so best stays the same.`,
          changed: oldBest !== best ? `best changed from ${oldBest} to ${best}.` : "Nothing changed.",
          scene: scene(nums, { [end]: oldBest !== best ? "done" : "compare" }, pointers, [{ from: start, to: end, label: `total = ${total}`, state: oldBest !== best ? "done" : "compare" }]),
          vars: [
            { name: "start", value: String(start) },
            { name: "end", value: String(end) },
            { name: "total", value: String(total) },
            { name: "best", value: String(best) },
          ],
          callStack: [],
        });
      }
    }

    const doneMarks: Partial<Record<number, VisualState>> = {};
    for (let k = 0; k < n; k++) doneMarks[k] = k >= bestStart && k <= bestEnd ? "done" : "skipped";
    rec.emit({
      point: "done",
      caption: `We tried all ${(n * (n + 1)) / 2} blocks. The largest sum is ${best}, from index ${bestStart} to index ${bestEnd}.`,
      changed: `We return ${best}.`,
      scene: scene(nums, doneMarks, [], [{ from: bestStart, to: bestEnd, label: `answer = ${best}`, state: "done" }]),
      vars: [{ name: "best", value: String(best) }],
      callStack: [],
    });
    return best;
  },
};
