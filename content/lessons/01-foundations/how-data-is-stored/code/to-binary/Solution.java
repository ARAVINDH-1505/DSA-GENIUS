public class Solution {
    /**
     * Return the binary digits of n (n >= 0), most important digit first.
     * Example: 13 -> {1, 1, 0, 1}, because 13 = 8 + 4 + 1.
     */
    public static int[] toBinary(int n) {
        if (n == 0) {  // @viz:zero
            return new int[] {0};
        }
        int[] buffer = new int[32]; // an int has at most 31 digits for a value >= 0
        int count = 0;  // @viz:start
        while (n > 0) {  // @viz:loop
            buffer[count++] = n % 2; // the remainder is the next digit, from the right  // @viz:remainder
            n /= 2; // int division drops the remainder  // @viz:halve
        }
        // We found the digits right to left, so copy them back in reverse order.
        int[] digits = new int[count];
        for (int i = 0; i < count; i++) {  // @viz:reverse
            digits[i] = buffer[count - 1 - i];
        }
        return digits;  // @viz:done
    }
}
