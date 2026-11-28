public class Solution {
    /** Return how many 1 digits n has in binary (n >= 0). */
    public static int countOnes(int n) {
        int count = 0;
        while (n > 0) {
            count += n % 2; // the last binary digit is n % 2
            n /= 2;         // drop the last binary digit
        }
        return count;
    }
}
