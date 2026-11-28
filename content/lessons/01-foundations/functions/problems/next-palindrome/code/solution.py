def is_palindrome(x):
    """Helper: True if the digits of x (x >= 0) read the same both ways."""
    original, backwards = x, 0
    while x > 0:
        backwards = backwards * 10 + x % 10
        x //= 10
    return original == backwards


def next_palindrome(n):
    """Return the smallest palindrome that is strictly bigger than n (n >= 0).

    We simply try n + 1, n + 2, ... and ask the helper each time.
    This is fast enough: for numbers below about 2.1 billion, the next palindrome
    is at most 110000 steps away (see the walkthrough).
    """
    candidate = n + 1
    while not is_palindrome(candidate):
        candidate += 1
    return candidate
