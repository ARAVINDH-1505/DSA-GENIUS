import java.util.Arrays;

public class Solution {
    /**
     * Return true if some value appears at least twice in nums.
     * Better idea: after sorting, equal values sit next to each other.
     */
    public static boolean hasDuplicate(int[] nums) {
        // Sort a copy, so the caller's array is not changed.
        int[] ordered = nums.clone();
        Arrays.sort(ordered);  // @viz:sort
        for (int i = 1; i < ordered.length; i++) {  // @viz:loop
            if (ordered[i] == ordered[i - 1]) {  // @viz:compare
                return true;  // @viz:found
            }
        }
        return false;  // @viz:none
    }
}
