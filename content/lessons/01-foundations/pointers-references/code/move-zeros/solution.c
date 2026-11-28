#include <stdlib.h>
#include <string.h>

/* Swap two ints through their addresses.
 * a and b are pointers: *a means "the value at address a".
 * Without pointers, swap would only change its own copies. */
static void swap(int* a, int* b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

/* Return a copy of nums with every 0 moved to the end.
 * The other values keep their order. The caller must free the result. */
int* moveZeros(int* nums, int numsSize, int* returnSize) {
    int* result = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    if (numsSize > 0) {
        memcpy(result, nums, sizeof(int) * (size_t)numsSize);  /* a copy */  // @viz:copy
    }
    int write = 0;  /* the next place for a non-zero value */
    for (int read = 0; read < numsSize; read++) {  // @viz:loop
        if (result[read] != 0) {  // @viz:check
            swap(&result[write], &result[read]);  /* & gives the address of each place */  // @viz:swap
            write++;
        }
    }
    *returnSize = numsSize;  /* returnSize is a pointer too: we write the length for the caller */
    return result;  // @viz:done
}
