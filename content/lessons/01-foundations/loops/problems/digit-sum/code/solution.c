/* Return the sum of the decimal digits of n. A minus sign is ignored.
 * We copy n into a long long first: -(-2147483648) does not fit in an int. */
int digitSum(int n) {
    long long m = n;
    if (m < 0) {
        m = -m;
    }
    int total = 0;
    while (m > 0) {
        total += (int)(m % 10);  /* the last digit */
        m /= 10;                 /* drop the last digit */
    }
    return total;
}
