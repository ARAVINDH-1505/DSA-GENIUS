/* Return the largest total of one block of neighbouring days.
 * Choosing no days is allowed. Then the total is 0. */
long long bestStretchScore(int* scores, int scoresSize) {
    long long best = 0;     /* choosing no days gives 0, so 0 is always possible */
    long long current = 0;  /* best total of a block that ends today (or no block) */

    for (int i = 0; i < scoresSize; i++) {
        current += scores[i];
        /* If the running total drops below 0, it can only hurt the next days. Start again. */
        if (current < 0) {
            current = 0;
        }
        if (current > best) {
            best = current;
        }
    }

    return best;
}
