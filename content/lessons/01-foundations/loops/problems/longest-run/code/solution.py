def longest_run(nums):
    """Return the length of the longest block of equal neighbouring values."""
    if len(nums) == 0:
        return 0
    best = 1  # one value on its own is a run of length 1
    current = 1  # length of the run that ends at the item we are looking at
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            current += 1  # the run goes on
        else:
            current = 1  # a new run starts here
        best = max(best, current)
    return best
