#include <stdlib.h>
#include <string.h>

static void swap(int* a, int* b) {
    int t = *a;
    *a = *b;
    *b = t;
}

/* nums holds only 0, 1, and 2. Return a sorted copy, made in one pass with three positions.
 *   low:  everything before low is 0
 *   mid:  the value we are looking at now
 *   high: everything after high is 2
 * The caller must free the result. */
int* sortColours(int* nums, int numsSize, int* returnSize) {
    int* a = malloc(sizeof(int) * (size_t)(numsSize > 0 ? numsSize : 1));
    if (numsSize > 0) {
        memcpy(a, nums, sizeof(int) * (size_t)numsSize);
    }
    int low = 0, mid = 0, high = numsSize - 1;
    while (mid <= high) {
        if (a[mid] == 0) {
            swap(&a[low], &a[mid]);
            low++;
            mid++;
        } else if (a[mid] == 1) {
            mid++;
        } else {  /* a 2: send it to the back. Do not move mid: the value we got back is not checked yet. */
            swap(&a[mid], &a[high]);
            high--;
        }
    }
    *returnSize = numsSize;
    return a;
}
