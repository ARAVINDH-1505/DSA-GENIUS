public class Solution {
    /** Helper: push x into the range lo..hi. */
    private static int clamp(int x, int lo, int hi) {
        if (x < lo) {
            return lo;
        }
        if (x > hi) {
            return hi;
        }
        return x;
    }

    /** Return a new array where every value is clamped into lo..hi (lo <= hi). */
    public static int[] clampAll(int[] nums, int lo, int hi) {
        int[] result = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            result[i] = clamp(nums[i], lo, hi);
        }
        return result;
    }
}
