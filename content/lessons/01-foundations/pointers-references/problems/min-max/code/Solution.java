public class Solution {
    /**
     * Helper that fills an "out" array of size 2.
     * Java passes the reference to the array, so writing out[0] and out[1]
     * changes the caller's array. (Java cannot pass the address of an int.)
     */
    private static void findMinMax(int[] nums, int[] out) {
        out[0] = nums[0];
        out[1] = nums[0];
        for (int x : nums) {
            if (x < out[0]) {
                out[0] = x;
            }
            if (x > out[1]) {
                out[1] = x;
            }
        }
    }

    /** Return {smallest, largest}, or an empty array for an empty input. */
    public static int[] minMax(int[] nums) {
        if (nums.length == 0) {
            return new int[0];
        }
        int[] out = new int[2];
        findMinMax(nums, out);
        return out;
    }
}
