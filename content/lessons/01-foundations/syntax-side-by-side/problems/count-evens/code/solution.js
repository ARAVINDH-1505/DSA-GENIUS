/** Return how many values in nums are even. */
export function countEvens(nums) {
  let count = 0;
  for (const x of nums) {
    // In JavaScript, -3 % 2 is -1, not 1. Testing "=== 0" works for every sign.
    if (x % 2 === 0) {
      count++;
    }
  }
  return count;
}
