/**
 * Return true if some value appears at least twice in nums.
 * Better idea: after sorting, equal values sit next to each other.
 */
export function hasDuplicate(nums) {
  // Sort a copy. Without (a, b) => a - b, JavaScript would sort numbers as text!
  const ordered = [...nums].sort((a, b) => a - b); // @viz:sort
  for (let i = 1; i < ordered.length; i++) { // @viz:loop
    if (ordered[i] === ordered[i - 1]) { // @viz:compare
      return true; // @viz:found
    }
  }
  return false; // @viz:none
}
