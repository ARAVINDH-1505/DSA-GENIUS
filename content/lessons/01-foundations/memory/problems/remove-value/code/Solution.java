public class Solution {
    /**
     * Return a new array with every copy of val taken out. The order of the rest stays the same.
     * A Java array has a fixed size, so we count first, then make an array of exactly that size.
     */
    public static int[] removeValue(int[] nums, int val) {
        int keep = 0;
        for (int x : nums) {
            if (x != val) {
                keep++;
            }
        }
        int[] result = new int[keep];
        int k = 0;
        for (int x : nums) {
            if (x != val) {
                result[k++] = x;
            }
        }
        return result;
    }
}
