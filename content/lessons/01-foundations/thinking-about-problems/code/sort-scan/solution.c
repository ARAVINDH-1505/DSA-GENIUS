#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

/* Compare two ints for qsort. (x > y) - (x < y) gives -1, 0, or 1
 * and, unlike x - y, it can never overflow. */
static int compareInts(const void* a, const void* b) {
    int x = *(const int*)a;
    int y = *(const int*)b;
    return (x > y) - (x < y);
}

/* Return true if some value appears at least twice in nums.
 * Better idea: after sorting, equal values sit next to each other. */
bool hasDuplicate(int* nums, int numsSize) {
    /* Sort a copy, so the caller's array is not changed. */
    int* ordered = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    if (numsSize > 0) {
        memcpy(ordered, nums, sizeof(int) * (size_t)numsSize);
    }
    qsort(ordered, (size_t)numsSize, sizeof(int), compareInts);  // @viz:sort

    bool found = false;
    for (int i = 1; i < numsSize; i++) {  // @viz:loop
        if (ordered[i] == ordered[i - 1]) {  // @viz:compare
            found = true;  // @viz:found
            break;
        }
    }
    free(ordered);
    return found;  // @viz:none
}
