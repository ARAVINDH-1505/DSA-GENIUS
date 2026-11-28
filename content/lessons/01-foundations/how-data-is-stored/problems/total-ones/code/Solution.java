public class Solution {
    /**
     * Return the total number of 1 digits in the binary forms of 0, 1, 2, ..., n.
     *
     * Idea: count one digit position at a time. The digit worth 2^k follows a
     * repeating pattern in 0, 1, 2, ...: 2^k zeros, then 2^k ones, and so on.
     * One full cycle is 2^(k+1) numbers long and holds 2^k ones.
     * We use long: n + 1 and 2^31 do not fit in an int.
     */
    public static long totalOnes(int n) {
        long total = 0;
        long count = (long) n + 1; // how many numbers we look at (0 to n)
        long half = 1;             // 2^k
        while (half <= n) {
            long cycle = half * 2;
            total += (count / cycle) * half;   // ones from the complete cycles
            long leftOver = count % cycle;     // numbers in the last, unfinished cycle
            total += Math.max(0, leftOver - half); // its ones come after the first `half` zeros
            half = cycle;
        }
        return total;
    }
}
