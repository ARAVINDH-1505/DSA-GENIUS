#include <stdlib.h>

/* Return a new array where item i is nums[0] + nums[1] + ... + nums[i].
 * The new array lives on the heap (malloc), so it can be returned.
 * The caller must free it. */
int* runningTotals(int* nums, int numsSize, int* returnSize) {
    int* result = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    int total = 0;  /* safe: the limits keep every total inside the int range */
    for (int i = 0; i < numsSize; i++) {
        total += nums[i];
        result[i] = total;
    }
    *returnSize = numsSize;
    return result;
}
