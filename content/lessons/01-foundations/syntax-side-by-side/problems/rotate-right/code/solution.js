/**
 * Return a new array where every value moves k places to the right, wrapping around.
 * A negative k moves values to the left. k may be bigger than the length.
 */
export function rotateRight(nums, k) {
  const n = nums.length;
  if (n === 0) {
    return [];
  }
  // In JavaScript, -1 % 5 is -1 (not 4). Adding n and taking % again fixes it.
  const shift = ((k % n) + n) % n;
  const result = new Array(n);
  for (let i = 0; i < n; i++) {
    result[(i + shift) % n] = nums[i];
  }
  return result;
}
