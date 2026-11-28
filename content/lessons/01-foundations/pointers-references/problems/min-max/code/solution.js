/**
 * Helper: return the smallest and largest value in one object (nums is not empty).
 * JavaScript can return several values by putting them in an object.
 */
function findMinMax(nums) {
  let lo = nums[0];
  let hi = nums[0];
  for (const x of nums) {
    if (x < lo) lo = x;
    if (x > hi) hi = x;
  }
  return { lo, hi };
}

/** Return [smallest, largest], or [] for an empty list. */
export function minMax(nums) {
  if (nums.length === 0) {
    return [];
  }
  const { lo, hi } = findMinMax(nums); // take both values out of the object
  return [lo, hi];
}
