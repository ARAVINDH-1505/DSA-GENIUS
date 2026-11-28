def is_palindrome(x):  # @viz:call
    """Helper function: return True if the digits of x read the same both ways."""
    if x < 0:  # the minus sign is only on the left, so it can never match  @viz:negative
        return False
    original = x
    backwards = 0
    while x > 0:  # build the number backwards, one digit at a time  @viz:reverse
        backwards = backwards * 10 + x % 10
        x //= 10
    return original == backwards  # this value goes back to the caller  @viz:compare


def count_palindromes(nums):
    """Return how many values in nums are palindromes."""
    count = 0
    for x in nums:  # @viz:loop
        if is_palindrome(x):  # call the helper and use its answer  @viz:ask
            count += 1  # @viz:count
    return count  # @viz:done
