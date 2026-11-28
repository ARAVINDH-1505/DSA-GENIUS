public class Solution {
    /**
     * Return how many steps it takes to reach 1 (n >= 1).
     * One step: if n is even, halve it. If n is odd, change it to 3n + 1.
     * The value can climb far above the start: from 704511 it reaches 56991483520,
     * which does not fit in an int. So we keep it in a long.
     */
    public static int collatzSteps(int n) {
        long x = n;
        int steps = 0;
        while (x != 1) {
            if (x % 2 == 0) {
                x /= 2;
            } else {
                x = 3 * x + 1;
            }
            steps++;
        }
        return steps;
    }
}
