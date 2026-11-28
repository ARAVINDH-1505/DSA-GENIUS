/* Return the total number of 1 digits in the binary forms of 0, 1, 2, ..., n.
 *
 * Idea: count one digit position at a time. The digit worth 2^k follows a
 * repeating pattern in 0, 1, 2, ...: 2^k zeros, then 2^k ones, and so on.
 * One full cycle is 2^(k+1) numbers long and holds 2^k ones.
 *
 * We use long long everywhere: n + 1 and 2^31 do not fit in an int,
 * and the total for the largest n is more than 33 billion. */
long long totalOnes(int n) {
    long long total = 0;
    long long count = (long long)n + 1;  /* how many numbers we look at (0 to n) */
    long long half = 1;                  /* 2^k */
    while (half <= n) {
        long long cycle = half * 2;
        total += (count / cycle) * half;          /* ones from the complete cycles */
        long long leftOver = count % cycle;       /* numbers in the last, unfinished cycle */
        if (leftOver > half) {
            total += leftOver - half;             /* its ones come after the first `half` zeros */
        }
        half = cycle;
    }
    return total;
}
