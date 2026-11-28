/* Return the largest sum of a block of neighbouring items (a subarray).
 * The block must have at least one item.
 * An empty array has no block, so we return 0 by agreement.
 * We use long long because the sum of many large ints can be too big for int. */
long long maxSubarraySum(int* nums, int numsSize) {
    if (numsSize == 0) {  // @viz:empty-check
        return 0;
    }

    /* current = best sum of a block that ends at the item we are looking at
     * best    = best sum we have seen anywhere so far */
    long long current = nums[0];  // @viz:init
    long long best = nums[0];

    for (int i = 1; i < numsSize; i++) {  // @viz:loop
        /* Either add nums[i] to the old block, or start a new block at nums[i]. */
        long long extended = current + nums[i];
        current = (nums[i] > extended) ? nums[i] : extended;  // @viz:extend
        /* Keep the best block seen so far. */
        if (current > best) {  // @viz:update-best
            best = current;
        }
    }

    return best;  // @viz:done
}
