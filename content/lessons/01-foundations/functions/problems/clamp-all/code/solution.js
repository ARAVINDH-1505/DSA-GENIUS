/** Helper: push x into the range lo..hi. */
function clamp(x, lo, hi) {
  if (x < lo) {
    return lo;
  }
  if (x > hi) {
    return hi;
  }
  return x;
}

/** Return a new array where every value is clamped into lo..hi (lo <= hi). */
export function clampAll(nums, lo, hi) {
  return nums.map((x) => clamp(x, lo, hi));
}
