def swap(items, i, j):
    """Swap two places of a list. The list is passed as a reference,
    so this changes the caller's list (no return value needed)."""
    items[i], items[j] = items[j], items[i]


def move_zeros(nums):
    """Return a copy of nums with every 0 moved to the end.
    The other values keep their order."""
    result = list(nums)  # a copy, so the caller's list is not changed  @viz:copy
    write = 0  # the next place for a non-zero value
    for read in range(len(result)):  # @viz:loop
        if result[read] != 0:  # @viz:check
            swap(result, write, read)  # @viz:swap
            write += 1
    return result  # @viz:done
