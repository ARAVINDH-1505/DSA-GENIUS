def reverse_array(nums):
    """Return a new list with the values of nums in reverse order.

    We swap from both ends toward the middle (the same idea works in every language).
    """
    result = list(nums)  # a copy, so the caller's list is not changed
    left, right = 0, len(result) - 1
    while left < right:
        result[left], result[right] = result[right], result[left]  # Python can swap in one line
        left += 1
        right -= 1
    return result
