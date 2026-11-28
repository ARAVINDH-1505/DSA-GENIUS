/**
 * Return the largest sum of a block of neighbouring items (a subarray).
 * The block must have at least one item.
 * An empty array has no block, so we return 0 by agreement.
 */
export function maxSubarraySum(nums) {
  if (nums.length === 0) { // @viz:empty-check
    return 0;
  }

  // current = best sum of a block that ends at the item we are looking at
  // best    = best sum we have seen anywhere so far
  let current = nums[0]; // @viz:init
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) { // @viz:loop
    // Either add nums[i] to the old block, or start a new block at nums[i].
    current = Math.max(nums[i], current + nums[i]); // @viz:extend
    // Keep the best block seen so far.
    best = Math.max(best, current); // @viz:update-best
  }

  return best; // @viz:done
}
