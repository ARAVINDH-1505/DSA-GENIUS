def rotate_right(nums, k):
    """Return a new list where every value moves k places to the right, wrapping around.

    A negative k moves values to the left. k may be bigger than the length.
    """
    n = len(nums)
    if n == 0:
        return []
    # In Python, % already gives a result from 0 to n - 1, even for negative k.
    shift = k % n
    result = [0] * n
    for i in range(n):
        result[(i + shift) % n] = nums[i]
    return result
