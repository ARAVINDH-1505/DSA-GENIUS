/** Return the length of the longest block of equal neighbouring values. */
export function longestRun(nums) {
  if (nums.length === 0) {
    return 0;
  }
  let best = 1; // one value on its own is a run of length 1
  let current = 1; // length of the run that ends at the item we are looking at
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) {
      current++; // the run goes on
    } else {
      current = 1; // a new run starts here
    }
    best = Math.max(best, current);
  }
  return best;
}
