def running_totals(nums):
    """Return a new list where item i is nums[0] + nums[1] + ... + nums[i]."""
    result = [0] * len(nums)  # a new list on the heap, the same size as the input
    total = 0
    for i, x in enumerate(nums):
        total += x
        result[i] = total
    return result
