/* Brute force: try every block and keep the best sum.
 * The block must have at least one item.
 * An empty array has no block, so we return 0 by agreement. */
long long maxSubarraySum(int* nums, int numsSize) {
    if (numsSize == 0) {  // @viz:empty-check
        return 0;
    }

    long long best = nums[0];  // @viz:init

    for (int start = 0; start < numsSize; start++) {  // @viz:outer
        long long total = 0;  // @viz:reset
        /* Grow the block one item at a time, starting at 'start'. */
        for (int end = start; end < numsSize; end++) {  // @viz:inner
            total += nums[end];  // @viz:add
            if (total > best) {  // @viz:update-best
                best = total;
            }
        }
    }

    return best;  // @viz:done
}
