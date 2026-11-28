#include <stdlib.h>

/* Return a new array with every copy of val taken out. The order of the rest stays the same.
 * C arrays cannot grow by themselves, so we use two passes:
 * first count how many values we keep, then ask for exactly that much heap memory.
 * The caller must free the result. */
int* removeValue(int* nums, int numsSize, int val, int* returnSize) {
    int keep = 0;
    for (int i = 0; i < numsSize; i++) {
        if (nums[i] != val) {
            keep++;
        }
    }
    int* result = malloc(sizeof(int) * (size_t)(keep > 0 ? keep : 1));
    int k = 0;
    for (int i = 0; i < numsSize; i++) {
        if (nums[i] != val) {
            result[k++] = nums[i];
        }
    }
    *returnSize = keep;
    return result;
}
