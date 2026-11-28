#include <stdlib.h>

/* nums is sorted. Return its values with every repeat removed, in order.
 * Two pointers move through the result: "read" walks over every value, and
 * "write" points at the place for the next new value.
 * The caller must free the result. */
int* removeDuplicatesSorted(int* nums, int numsSize, int* returnSize) {
    int* result = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    *returnSize = 0;
    if (numsSize == 0) {
        return result;
    }
    int* write = result;       /* points at the last value written */
    *write = nums[0];          /* the first value is always kept */
    for (const int* read = nums + 1; read < nums + numsSize; read++) {
        if (*read != *write) { /* a new value (the list is sorted) */
            write++;           /* move to the next free place */
            *write = *read;
        }
    }
    *returnSize = (int)(write - result) + 1;  /* pointer subtraction gives the distance */
    return result;
}
