def has_duplicate(nums):
    """Return True if some value appears at least twice in nums.

    Better idea: after sorting, equal values sit next to each other.
    So we only need to compare each value with its left neighbour.
    """
    ordered = sorted(nums)  # @viz:sort
    for i in range(1, len(ordered)):  # @viz:loop
        if ordered[i] == ordered[i - 1]:  # @viz:compare
            return True  # @viz:found
    return False  # @viz:none
