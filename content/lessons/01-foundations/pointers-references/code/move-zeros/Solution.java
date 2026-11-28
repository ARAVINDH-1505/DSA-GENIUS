public class Solution {
    /**
     * Swap two places of an array. The array variable holds a reference,
     * so this changes the caller's array (no return value needed).
     */
    private static void swap(int[] items, int i, int j) {
        int temp = items[i];
        items[i] = items[j];
        items[j] = temp;
    }

    /**
     * Return a copy of nums with every 0 moved to the end.
     * The other values keep their order.
     */
    public static int[] moveZeros(int[] nums) {
        int[] result = nums.clone(); // a copy, so the caller's array is not changed  // @viz:copy
        int write = 0; // the next place for a non-zero value
        for (int read = 0; read < result.length; read++) {  // @viz:loop
            if (result[read] != 0) {  // @viz:check
                swap(result, write, read);  // @viz:swap
                write++;
            }
        }
        return result;  // @viz:done
    }
}
