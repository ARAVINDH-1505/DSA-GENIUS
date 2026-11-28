#include <stdbool.h>

/* Helper: true if the digits of x (x >= 0) read the same both ways. */
static bool isPalindrome(long long x) {
    long long original = x;
    long long backwards = 0;
    while (x > 0) {
        backwards = backwards * 10 + x % 10;
        x /= 10;
    }
    return original == backwards;
}

/* Return the smallest palindrome that is strictly bigger than n (n >= 0).
 * We try n + 1, n + 2, ... and ask the helper each time.
 * long long: for n = 2147483647 the answer is 2147557412, which does not fit in an int. */
long long nextPalindrome(int n) {
    long long candidate = (long long)n + 1;
    while (!isPalindrome(candidate)) {
        candidate++;
    }
    return candidate;
}
