/* Return how many values in nums are even. */
int countEvens(int* nums, int numsSize) {
    int count = 0;
    for (int i = 0; i < numsSize; i++) {
        /* In C, -3 % 2 is -1, not 1. Testing "== 0" works for every sign. */
        if (nums[i] % 2 == 0) {
            count++;
        }
    }
    return count;
}
