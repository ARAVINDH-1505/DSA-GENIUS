public class Solution {
    /**
     * Return how many binary digits must change to turn a into b (a, b >= 0).
     * We compare the last digits of a and b, then drop them, until both are 0.
     */
    public static int bitsToFlip(int a, int b) {
        int flips = 0;
        while (a > 0 || b > 0) {
            if (a % 2 != b % 2) { // the last digits differ, so this digit must change
                flips++;
            }
            a /= 2;
            b /= 2;
        }
        return flips;
    }
}
