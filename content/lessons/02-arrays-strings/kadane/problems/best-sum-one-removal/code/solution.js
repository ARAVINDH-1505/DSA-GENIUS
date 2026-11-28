/**
 * Return the largest sum of a block of neighbouring items,
 * where you may remove at most one item from the block.
 * The block must still have at least one item after the removal.
 * An empty array has no block, so we return 0 by agreement.
 */
export function maxSumAfterOneRemoval(nums) {
  if (nums.length === 0) {
    return 0;
  }

  let keep = nums[0]; // best block ending here, nothing removed
  let removed = 0; // best block ending here, one item removed
  // (0 stands for "removed nums[0]", which only counts once we add more)
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    // Keep x after an earlier removal, or remove x itself.
    removed = Math.max(removed + x, keep);
    // Without removal: extend the old block, or start a new block at x.
    keep = Math.max(keep + x, x);
    best = Math.max(best, keep, removed);
  }

  return best;
}
