def max_sum_after_one_removal(nums):
    """Return the largest sum of a block of neighbouring items,
    where you may remove at most one item from the block.

    The block must still have at least one item after the removal.
    An empty list has no block, so we return 0 by agreement.
    """
    if len(nums) == 0:
        return 0

    keep = nums[0]   # best block ending here, nothing removed
    removed = 0      # best block ending here, one item removed
                     # (0 here stands for "removed nums[0]", which only counts once we add more)
    best = nums[0]

    for i in range(1, len(nums)):
        x = nums[i]
        # With one removal, the block ending at x either:
        #   - already removed something earlier, and keeps x, or
        #   - removes x itself, so it is the best "keep" block ending just before x.
        removed = max(removed + x, keep)
        # Without removal: extend the old block with x, or start a new block at x.
        keep = max(keep + x, x)
        best = max(best, keep, removed)

    return best
