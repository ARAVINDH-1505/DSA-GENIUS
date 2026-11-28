public class Solution {
    /**
     * Return the index of the first value bigger than limit, or -1 if there is none.
     * We use a while loop so you can see all three parts of a loop.
     * (The same loop as a for loop: for (int i = 0; i < nums.length; i++) { ... })
     */
    public static int firstAbove(int[] nums, int limit) {
        int i = 0; // 1. start value  // @viz:init
        while (i < nums.length) { // 2. condition: is there an item left?  // @viz:condition
            if (nums[i] > limit) {  // @viz:check
                return i; // found it, so stop the loop early  // @viz:found
            }
            i++; // 3. update: move to the next item  // @viz:update
        }
        return -1; // the loop ended without finding a value  // @viz:none
    }
}
