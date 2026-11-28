#include <stdio.h>

int main(void) {
    /* scanf("%d") skips spaces and line breaks, so the numbers can be
     * on one line or on many lines. */
    int n;
    if (scanf("%d", &n) != 1) {  /* the first word says how many numbers follow */  // @viz:read @viz:count
        return 1;  /* the input did not start with a number */
    }
    long long total = 0;
    int biggest = 0;
    for (int i = 0; i < n; i++) {  // @viz:loop
        int x;
        if (scanf("%d", &x) != 1) {  // @viz:take
            return 1;
        }
        total += x;  // @viz:add
        if (i == 0 || x > biggest) {  // @viz:compare
            biggest = x;
        }
    }
    printf("%lld\n", total);  /* %lld prints a long long */  // @viz:print-sum
    if (n == 0) {  // @viz:print-max
        printf("empty\n");
    } else {
        printf("%d\n", biggest);
    }
    return 0;
}
