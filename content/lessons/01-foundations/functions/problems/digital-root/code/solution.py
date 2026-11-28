def digit_sum(n):
    """Helper: the sum of the decimal digits of n (n >= 0)."""
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total


def digital_root(n):
    """Keep adding the digits of n until only one digit is left (n >= 0)."""
    while n >= 10:
        n = digit_sum(n)  # the helper does one round of adding
    return n
