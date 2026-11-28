public class Solution {
    /** Helper: true if the digits of x (x >= 0) read the same both ways. */
    private static boolean isPalindrome(long x) {
        long original = x;
        long backwards = 0;
        while (x > 0) {
            backwards = backwards * 10 + x % 10;
            x /= 10;
        }
        return original == backwards;
    }

    /**
     * Return the smallest palindrome that is strictly bigger than n (n >= 0).
     * We try n + 1, n + 2, ... and ask the helper each time.
     * long: for n = 2147483647 the answer is 2147557412, which does not fit in an int.
     */
    public static long nextPalindrome(int n) {
        long candidate = (long) n + 1;
        while (!isPalindrome(candidate)) {
            candidate++;
        }
        return candidate;
    }
}
