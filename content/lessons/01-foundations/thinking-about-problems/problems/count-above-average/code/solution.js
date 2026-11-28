/**
 * Return how many values are strictly bigger than the average of nums.
 * "x > sum / n" is the same as "x * n > sum" (n is positive),
 * and the second form uses only whole numbers, so no rounding can creep in.
 */
export function countAboveAverage(nums) {
  const n = nums.length;
  if (n === 0) {
    return 0;
  }
  let total = 0;
  for (const x of nums) {
    total += x;
  }
  let count = 0;
  for (const x of nums) {
    if (x * n > total) {
      count++;
    }
  }
  return count;
}
