public class Solution {
    /** Return how many values in nums are even. */
    public static int countEvens(int[] nums) {
        int count = 0;
        for (int x : nums) {
            // In Java, -3 % 2 is -1, not 1. Testing "== 0" works for every sign.
            if (x % 2 == 0) {
                count++;
            }
        }
        return count;
    }
}
