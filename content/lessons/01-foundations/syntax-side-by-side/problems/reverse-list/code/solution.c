#include <stdlib.h>
#include <string.h>

/* Return a new array with the values of nums in reverse order.
 * We swap from both ends toward the middle. The caller must free the result. */
int* reverseArray(int* nums, int numsSize, int* returnSize) {
    int* result = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    if (numsSize > 0) {
        memcpy(result, nums, sizeof(int) * (size_t)numsSize);  /* a copy */
    }
    int left = 0, right = numsSize - 1;
    while (left < right) {
        int temp = result[left];  /* C needs a helper variable to swap */
        result[left] = result[right];
        result[right] = temp;
        left++;
        right--;
    }
    *returnSize = numsSize;
    return result;
}
