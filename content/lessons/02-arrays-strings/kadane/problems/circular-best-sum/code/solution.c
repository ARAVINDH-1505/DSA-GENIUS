/* Return the largest sum of a non-empty block when the array is a circle.
 * A block may wrap from the end back to the start.
 * An empty array has no block, so we return 0 by agreement. */
long long maxCircularSum(int* nums, int numsSize) {
    if (numsSize == 0) {
        return 0;
    }

    long long total = 0;
    long long curMax = 0, bestMax = nums[0];  /* Kadane for the largest block */
    long long curMin = 0, bestMin = nums[0];  /* Kadane for the smallest block */

    for (int i = 0; i < numsSize; i++) {
        long long x = nums[i];
        total += x;
        curMax = (x > curMax + x) ? x : curMax + x;
        if (curMax > bestMax) bestMax = curMax;
        curMin = (x < curMin + x) ? x : curMin + x;
        if (curMin < bestMin) bestMin = curMin;
    }

    /* If every item is negative, the wrap-around block would be empty. That is not allowed. */
    if (bestMax < 0) {
        return bestMax;
    }

    /* A wrap-around block is everything except one middle block.
     * It is largest when the middle block we leave out is the smallest. */
    long long wrap = total - bestMin;
    return (wrap > bestMax) ? wrap : bestMax;
}
