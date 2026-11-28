/**
 * Walk from left to right. Return [v] for the first value v that we meet
 * for the second time, or [] if no value repeats.
 */
export function firstRepeat(nums) {
  const seen = new Set(); // values we have met so far
  for (const x of nums) {
    if (seen.has(x)) {
      return [x];
    }
    seen.add(x);
  }
  return [];
}
