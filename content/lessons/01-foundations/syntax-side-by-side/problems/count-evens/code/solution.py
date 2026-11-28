def count_evens(nums):
    """Return how many values in nums are even."""
    count = 0
    for x in nums:
        # Test "== 0", not "== 1" for odd: in other languages -3 % 2 is -1, not 1.
        if x % 2 == 0:
            count += 1
    return count
