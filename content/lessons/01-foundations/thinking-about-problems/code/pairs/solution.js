/**
 * Return true if some value appears at least twice in nums.
 * Brute force: compare every pair of positions once.
 */
export function hasDuplicate(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) { // @viz:outer
    // Only look to the right of i, so each pair is checked once.
    for (let j = i + 1; j < n; j++) { // @viz:inner
      if (nums[i] === nums[j]) { // @viz:compare
        return true; // @viz:found
      }
    }
  }
  return false; // @viz:none
}
