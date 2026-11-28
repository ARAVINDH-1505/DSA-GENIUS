public class Solution {
    /** Return a new array where item i is nums[0] + nums[1] + ... + nums[i]. */
    public static int[] runningTotals(int[] nums) {
        int[] result = new int[nums.length]; // a new array on the heap
        int total = 0; // safe: the limits keep every total inside the int range
        for (int i = 0; i < nums.length; i++) {
            total += nums[i];
            result[i] = total;
        }
        return result;
    }
}
