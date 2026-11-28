public class Solution {
    /**
     * Return how many values are strictly bigger than the average of nums.
     * "x > sum / n" is the same as "x * n > sum" (n is positive),
     * and the second form avoids integer division, which would cut off the fraction.
     */
    public static int countAboveAverage(int[] nums) {
        int n = nums.length;
        if (n == 0) {
            return 0;
        }
        long total = 0; // the sum of many ints can be too big for int
        for (int x : nums) {
            total += x;
        }
        int count = 0;
        for (int x : nums) {
            if ((long) x * n > total) {
                count++;
            }
        }
        return count;
    }
}
