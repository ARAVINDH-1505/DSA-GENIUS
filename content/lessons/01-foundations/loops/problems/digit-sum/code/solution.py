def digit_sum(n):
    """Return the sum of the decimal digits of n. A minus sign is ignored."""
    n = abs(n)  # Python ints have no size limit, so abs never overflows here
    total = 0
    while n > 0:
        total += n % 10  # the last digit
        n //= 10  # drop the last digit
    return total
