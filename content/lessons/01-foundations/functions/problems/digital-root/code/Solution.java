public class Solution {
    /** Helper: the sum of the decimal digits of n (n >= 0). */
    private static int digitSum(int n) {
        int total = 0;
        while (n > 0) {
            total += n % 10;
            n /= 10;
        }
        return total;
    }

    /** Keep adding the digits of n until only one digit is left (n >= 0). */
    public static int digitalRoot(int n) {
        while (n >= 10) {
            n = digitSum(n); // the helper does one round of adding
        }
        return n;
    }
}
