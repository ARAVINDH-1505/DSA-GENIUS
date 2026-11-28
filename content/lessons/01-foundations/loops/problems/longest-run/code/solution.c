/* Return the length of the longest block of equal neighbouring values. */
int longestRun(int* nums, int numsSize) {
    if (numsSize == 0) {
        return 0;
    }
    int best = 1;     /* one value on its own is a run of length 1 */
    int current = 1;  /* length of the run that ends at the item we are looking at */
    for (int i = 1; i < numsSize; i++) {
        if (nums[i] == nums[i - 1]) {
            current++;    /* the run goes on */
        } else {
            current = 1;  /* a new run starts here */
        }
        if (current > best) {
            best = current;
        }
    }
    return best;
}
