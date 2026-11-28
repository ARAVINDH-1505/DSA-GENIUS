#include <stdlib.h>

/* Helper: push x into the range lo..hi. */
static int clamp(int x, int lo, int hi) {
    if (x < lo) {
        return lo;
    }
    if (x > hi) {
        return hi;
    }
    return x;
}

/* Return a new array where every value is clamped into lo..hi (lo <= hi).
 * The caller must free the result. */
int* clampAll(int* nums, int numsSize, int lo, int hi, int* returnSize) {
    int* result = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    for (int i = 0; i < numsSize; i++) {
        result[i] = clamp(nums[i], lo, hi);
    }
    *returnSize = numsSize;
    return result;
}
