// Java: every variable has a type, and all code lives inside a class.
// An array knows its own length: nums.length.
public class Solution {
    public static long sumArray(int[] nums) {
        long total = 0; // long holds much bigger sums than int  // @viz:start
        for (int x : nums) { // "for each x in nums"  // @viz:loop
            total += x;  // @viz:add
        }
        return total;  // @viz:done
    }
}
