public class Solution {
    /**
     * Return the largest total of one block of neighbouring days.
     * Choosing no days is allowed. Then the total is 0.
     */
    public static long bestStretchScore(int[] scores) {
        long best = 0;     // choosing no days gives 0, so 0 is always possible
        long current = 0;  // best total of a block that ends today (or no block)

        for (int s : scores) {
            // If the running total drops below 0, it can only hurt the next days. Start again.
            current = Math.max(0, current + s);
            best = Math.max(best, current);
        }

        return best;
    }
}
