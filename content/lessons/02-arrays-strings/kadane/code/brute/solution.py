def max_subarray_sum(nums):
    """Brute force: try every block and keep the best sum.

    The block must have at least one item.
    An empty list has no block, so we return 0 by agreement.
    """
    if len(nums) == 0:  # @viz:empty-check
        return 0

    best = nums[0]  # @viz:init

    for start in range(len(nums)):  # @viz:outer
        total = 0  # @viz:reset
        # Grow the block one item at a time, starting at 'start'.
        for end in range(start, len(nums)):  # @viz:inner
            total += nums[end]  # @viz:add
            best = max(best, total)  # @viz:update-best

    return best  # @viz:done
