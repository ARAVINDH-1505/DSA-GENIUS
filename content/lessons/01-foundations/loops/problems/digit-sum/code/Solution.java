public class Solution {
    /**
     * Return the sum of the decimal digits of n. A minus sign is ignored.
     * We copy n into a long first: Math.abs(-2147483648) is still negative for an int.
     */
    public static int digitSum(int n) {
        long m = Math.abs((long) n);
        int total = 0;
        while (m > 0) {
            total += (int) (m % 10); // the last digit
            m /= 10;                 // drop the last digit
        }
        return total;
    }
}
