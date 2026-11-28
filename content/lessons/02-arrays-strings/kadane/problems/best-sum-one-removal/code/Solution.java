public class Solution {
    /**
     * Return the largest sum of a block of neighbouring items,
     * where you may remove at most one item from the block.
     * The block must still have at least one item after the removal.
     * An empty array has no block, so we return 0 by agreement.
     */
    public static long maxSumAfterOneRemoval(int[] nums) {
        if (nums.length == 0) {
            return 0;
        }

        long keep = nums[0]; // best block ending here, nothing removed
        long removed = 0;    // best block ending here, one item removed
                             // (0 stands for "removed nums[0]", which only counts once we add more)
        long best = nums[0];

        for (int i = 1; i < nums.length; i++) {
            long x = nums[i];
            // Keep x after an earlier removal, or remove x itself.
            removed = Math.max(removed + x, keep);
            // Without removal: extend the old block, or start a new block at x.
            keep = Math.max(keep + x, x);
            best = Math.max(best, Math.max(keep, removed));
        }

        return best;
    }
}
