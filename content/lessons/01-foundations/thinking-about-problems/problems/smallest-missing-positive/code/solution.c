#include <stdbool.h>
#include <stdlib.h>

/* Return the smallest whole number 1, 2, 3, ... that is NOT in nums.
 * Key fact: with n values, the answer is at most n + 1,
 * so we only need to remember which of 1..n are present. */
int smallestMissingPositive(int* nums, int numsSize) {
    int n = numsSize;
    /* calloc fills the memory with zeros, so every entry starts as false. */
    bool* present = calloc((size_t)n + 2, sizeof(bool));
    for (int i = 0; i < n; i++) {
        int x = nums[i];
        if (x >= 1 && x <= n) {  /* values outside 1..n can never be the answer */
            present[x] = true;
        }
    }
    int answer = 1;
    while (present[answer]) {
        answer++;
    }
    free(present);
    return answer;
}
