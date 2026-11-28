public class Solution {
    /**
     * Brute force: try every block and keep the best sum.
     * The block must have at least one item.
     * An empty array has no block, so we return 0 by agreement.
     */
    public static long maxSubarraySum(int[] nums) {
        if (nums.length == 0) {  // @viz:empty-check
            return 0;
        }

        long best = nums[0];  // @viz:init

        for (int start = 0; start < nums.length; start++) {  // @viz:outer
            long total = 0;  // @viz:reset
            // Grow the block one item at a time, starting at 'start'.
            for (int end = start; end < nums.length; end++) {  // @viz:inner
                total += nums[end];  // @viz:add
                best = Math.max(best, total);  // @viz:update-best
            }
        }

        return best;  // @viz:done
    }
}
