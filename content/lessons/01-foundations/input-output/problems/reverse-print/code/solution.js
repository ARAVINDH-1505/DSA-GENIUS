import { readFileSync } from "node:fs";

const data = readFileSync(0, "utf8").split(/\s+/).filter(Boolean);
const n = Number(data[0]);
const nums = data.slice(1, n + 1); // keep them as words: we only print them again
// join(" ") puts exactly one space between words, and none at the end.
console.log(nums.reverse().join(" "));
