/**
 * Return a new array with the values of nums in reverse order.
 * We swap from both ends toward the middle.
 */
export function reverseArray(nums) {
  const result = [...nums]; // a copy, so the caller's array is not changed
  let left = 0;
  let right = result.length - 1;
  while (left < right) {
    [result[left], result[right]] = [result[right], result[left]]; // swap in one line
    left++;
    right--;
  }
  return result;
}
