/* Return the largest sum of a block of neighbouring items,
 * where you may remove at most one item from the block.
 * The block must still have at least one item after the removal.
 * An empty array has no block, so we return 0 by agreement. */

static long long max2(long long a, long long b) {
    return a > b ? a : b;
}

long long maxSumAfterOneRemoval(int* nums, int numsSize) {
    if (numsSize == 0) {
        return 0;
    }

    long long keep = nums[0];  /* best block ending here, nothing removed */
    long long removed = 0;     /* best block ending here, one item removed
                                  (0 stands for "removed nums[0]", which only counts once we add more) */
    long long best = nums[0];

    for (int i = 1; i < numsSize; i++) {
        long long x = nums[i];
        /* Keep x after an earlier removal, or remove x itself. */
        removed = max2(removed + x, keep);
        /* Without removal: extend the old block, or start a new block at x. */
        keep = max2(keep + x, x);
        best = max2(best, max2(keep, removed));
    }

    return best;
}
