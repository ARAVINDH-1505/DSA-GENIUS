import { readFileSync } from "node:fs";

// Read ALL the input at once (0 means standard input) and split it into words.
const data = readFileSync(0, "utf8").split(/\s+/).filter(Boolean); // @viz:read
const n = Number(data[0]); // the first word says how many numbers follow  @viz:count
let total = 0;
let biggest = null; // no number seen yet
for (let i = 1; i <= n; i++) { // @viz:loop
  const x = Number(data[i]); // words are text, so turn each one into a number  @viz:take
  total += x; // @viz:add
  if (biggest === null || x > biggest) { // @viz:compare
    biggest = x;
  }
}
console.log(total); // @viz:print-sum
console.log(biggest === null ? "empty" : biggest); // @viz:print-max
