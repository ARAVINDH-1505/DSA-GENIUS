/* C: every variable has a type, blocks use { }, and lines end with ;
 * An array does not know its own length, so we pass the size as well. */
long long sumArray(int* nums, int numsSize) {
    long long total = 0;  /* long long holds much bigger sums than int */  // @viz:start
    for (int i = 0; i < numsSize; i++) {  // @viz:loop
        total += nums[i];  // @viz:add
    }
    return total;  // @viz:done
}
