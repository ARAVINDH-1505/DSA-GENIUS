// JavaScript: no types are written. "let" makes a variable that can change.
export function sumArray(nums) {
  let total = 0; // @viz:start
  for (const x of nums) { // "for...of" visits each item in order  @viz:loop
    total += x; // @viz:add
  }
  return total; // @viz:done
}
