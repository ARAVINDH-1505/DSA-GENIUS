def has_duplicate(nums):
    """Return True if some value appears at least twice in nums.

    Brute force: compare every pair of positions once.
    """
    n = len(nums)
    for i in range(n):  # @viz:outer
        # Only look to the right of i, so each pair is checked once.
        for j in range(i + 1, n):  # @viz:inner
            if nums[i] == nums[j]:  # @viz:compare
                return True  # @viz:found
    return False  # @viz:none
