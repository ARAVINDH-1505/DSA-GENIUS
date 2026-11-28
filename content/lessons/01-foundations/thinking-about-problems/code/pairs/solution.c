#include <stdbool.h>

/* Return true if some value appears at least twice in nums.
 * Brute force: compare every pair of positions once. */
bool hasDuplicate(int* nums, int numsSize) {
    for (int i = 0; i < numsSize; i++) {  // @viz:outer
        /* Only look to the right of i, so each pair is checked once. */
        for (int j = i + 1; j < numsSize; j++) {  // @viz:inner
            if (nums[i] == nums[j]) {  // @viz:compare
                return true;  // @viz:found
            }
        }
    }
    return false;  // @viz:none
}
