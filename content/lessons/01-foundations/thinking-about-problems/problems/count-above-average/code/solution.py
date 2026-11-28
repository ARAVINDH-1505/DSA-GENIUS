def count_above_average(nums):
    """Return how many values are strictly bigger than the average of nums.

    We never compute the average itself. "x > sum / n" is the same as "x * n > sum"
    (because n is positive), and the second form uses only whole numbers.
    """
    n = len(nums)
    if n == 0:
        return 0
    total = sum(nums)
    count = 0
    for x in nums:
        if x * n > total:
            count += 1
    return count
