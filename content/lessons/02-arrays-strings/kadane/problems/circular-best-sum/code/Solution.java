public class Solution {
    /**
     * Return the largest sum of a non-empty block when the array is a circle.
     * A block may wrap from the end back to the start.
     * An empty array has no block, so we return 0 by agreement.
     */
    public static long maxCircularSum(int[] nums) {
        if (nums.length == 0) {
            return 0;
        }

        long total = 0;
        long curMax = 0, bestMax = nums[0]; // Kadane for the largest block
        long curMin = 0, bestMin = nums[0]; // Kadane for the smallest block

        for (int x : nums) {
            total += x;
            curMax = Math.max(x, curMax + x);
            bestMax = Math.max(bestMax, curMax);
            curMin = Math.min(x, curMin + x);
            bestMin = Math.min(bestMin, curMin);
        }

        // If every item is negative, the wrap-around block would be empty. That is not allowed.
        if (bestMax < 0) {
            return bestMax;
        }

        // A wrap-around block is everything except one middle block.
        // It is largest when the middle block we leave out is the smallest.
        return Math.max(bestMax, total - bestMin);
    }
}
