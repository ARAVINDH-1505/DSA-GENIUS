#include <stdlib.h>

/* Return the binary digits of n (n >= 0), most important digit first.
 * Example: 13 -> {1, 1, 0, 1}, because 13 = 8 + 4 + 1.
 * An int has at most 31 digits for a value >= 0, so 32 places are enough.
 * The caller must free the returned array. */
int* toBinary(int n, int* returnSize) {
    int* digits = malloc(sizeof(int) * 32);
    *returnSize = 0;
    if (n == 0) {  // @viz:zero
        digits[0] = 0;
        *returnSize = 1;
        return digits;
    }
    int count = 0;  // @viz:start
    while (n > 0) {  // @viz:loop
        digits[count++] = n % 2;  /* the remainder is the next digit, from the right */  // @viz:remainder
        n /= 2;  /* int division drops the remainder */  // @viz:halve
    }
    /* We found the digits right to left, so flip them. */
    for (int i = 0, j = count - 1; i < j; i++, j--) {  // @viz:reverse
        int t = digits[i];
        digits[i] = digits[j];
        digits[j] = t;
    }
    *returnSize = count;
    return digits;  // @viz:done
}
