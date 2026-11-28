#include <stdbool.h>

/* Helper function: return true if the digits of x read the same both ways.
 * "static" means only this file can use it. */
static bool isPalindrome(int x) {  // @viz:call
    if (x < 0) {  /* the minus sign is only on the left, so it can never match */  // @viz:negative
        return false;
    }
    int original = x;
    /* long long: 2147483647 written backwards (7463847412) does not fit in an int. */
    long long backwards = 0;
    while (x > 0) {  /* build the number backwards, one digit at a time */  // @viz:reverse
        backwards = backwards * 10 + x % 10;
        x /= 10;
    }
    return original == backwards;  /* this value goes back to the caller */  // @viz:compare
}

/* Return how many values in nums are palindromes. */
int countPalindromes(int* nums, int numsSize) {
    int count = 0;
    for (int i = 0; i < numsSize; i++) {  // @viz:loop
        if (isPalindrome(nums[i])) {  /* call the helper and use its answer */  // @viz:ask
            count++;  // @viz:count
        }
    }
    return count;  // @viz:done
}
