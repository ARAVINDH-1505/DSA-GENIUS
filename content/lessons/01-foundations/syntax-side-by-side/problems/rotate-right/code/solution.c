#include <stdlib.h>

/* Return a new array where every value moves k places to the right, wrapping around.
 * A negative k moves values to the left. k may be bigger than the length.
 * The caller must free the result. */
int* rotateRight(int* nums, int numsSize, int k, int* returnSize) {
    int n = numsSize;
    int* result = malloc(sizeof(int) * (size_t)(n > 0 ? n : 1));
    *returnSize = n;
    if (n == 0) {
        return result;
    }
    /* In C, -1 % 5 is -1 (not 4). Adding n and taking % again
     * gives a shift from 0 to n - 1 for any k. */
    int shift = ((k % n) + n) % n;
    for (int i = 0; i < n; i++) {
        result[(i + shift) % n] = nums[i];
    }
    return result;
}
