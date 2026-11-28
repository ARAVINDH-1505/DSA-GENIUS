def find_min_max(nums):
    """Helper: return the smallest and largest value as a pair (nums is not empty).
    Python can return two values at once as a tuple."""
    lo = hi = nums[0]
    for x in nums:
        if x < lo:
            lo = x
        if x > hi:
            hi = x
    return lo, hi


def min_max(nums):
    """Return [smallest, largest], or [] for an empty list."""
    if not nums:
        return []
    lo, hi = find_min_max(nums)
    return [lo, hi]
