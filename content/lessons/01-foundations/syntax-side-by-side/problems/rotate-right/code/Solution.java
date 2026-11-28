public class Solution {
    /**
     * Return a new array where every value moves k places to the right, wrapping around.
     * A negative k moves values to the left. k may be bigger than the length.
     */
    public static int[] rotateRight(int[] nums, int k) {
        int n = nums.length;
        int[] result = new int[n];
        if (n == 0) {
            return result;
        }
        // In Java, -1 % 5 is -1 (not 4). Math.floorMod always gives 0 to n - 1.
        int shift = Math.floorMod(k, n);
        for (int i = 0; i < n; i++) {
            result[(i + shift) % n] = nums[i];
        }
        return result;
    }
}
