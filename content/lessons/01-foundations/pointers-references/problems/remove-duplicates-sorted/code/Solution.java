import java.util.Arrays;

public class Solution {
    /**
     * nums is sorted. Return its values with every repeat removed, in order.
     * Two positions move through a copy: read looks at every value,
     * and write marks where the next new value goes.
     */
    public static int[] removeDuplicatesSorted(int[] nums) {
        if (nums.length == 0) {
            return new int[0];
        }
        int[] result = nums.clone();
        int write = 1; // result[0] is always kept
        for (int read = 1; read < result.length; read++) {
            if (result[read] != result[write - 1]) { // a new value (the list is sorted)
                result[write] = result[read];
                write++;
            }
        }
        return Arrays.copyOf(result, write); // only the first write places hold the answer
    }
}
