#include <stdlib.h>

/* Helper with two "out parameters".
 * A C function can return only one value. To hand back two, the caller passes
 * the addresses of its own variables, and the helper writes into them through *lo and *hi.
 * "const int*" promises that the helper will not change the array. */
static void findMinMax(const int* nums, int n, int* lo, int* hi) {
    *lo = nums[0];
    *hi = nums[0];
    for (int i = 1; i < n; i++) {
        if (nums[i] < *lo) {
            *lo = nums[i];
        }
        if (nums[i] > *hi) {
            *hi = nums[i];
        }
    }
}

/* Return {smallest, largest}, or an empty array for an empty input.
 * The caller must free the result. */
int* minMax(int* nums, int numsSize, int* returnSize) {
    int* result = malloc(sizeof(int) * 2);
    *returnSize = 0;
    if (numsSize == 0) {
        return result;
    }
    int lo, hi;
    findMinMax(nums, numsSize, &lo, &hi);  /* & passes the address of lo and of hi */
    result[0] = lo;
    result[1] = hi;
    *returnSize = 2;
    return result;
}
