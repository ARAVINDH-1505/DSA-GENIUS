def clamp(x, lo, hi):
    """Helper: push x into the range lo..hi."""
    if x < lo:
        return lo
    if x > hi:
        return hi
    return x


def clamp_all(nums, lo, hi):
    """Return a new list where every value is clamped into lo..hi (lo <= hi)."""
    return [clamp(x, lo, hi) for x in nums]
