/* Return how many values are strictly bigger than the average of nums.
 * "x > sum / n" is the same as "x * n > sum" (n is positive),
 * and the second form avoids integer division, which would cut off the fraction. */
int countAboveAverage(int* nums, int numsSize) {
    if (numsSize == 0) {
        return 0;
    }
    long long total = 0;  /* the sum of many ints can be too big for int */
    for (int i = 0; i < numsSize; i++) {
        total += nums[i];
    }
    int count = 0;
    for (int i = 0; i < numsSize; i++) {
        if ((long long)nums[i] * numsSize > total) {
            count++;
        }
    }
    return count;
}
