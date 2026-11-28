#include <stdio.h>

int main(void) {
    /* There is no count at the start. scanf returns how many values it read,
     * so "== 2" is false when the input ends. */
    long long a, b;
    while (scanf("%lld %lld", &a, &b) == 2) {
        printf("%lld\n", a + b);  /* long long: the sum can pass the int limit */
    }
    return 0;
}
