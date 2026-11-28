def max_subarray_sum(nums):
    """Return the largest sum of a block of neighbouring items (a subarray).

    The block must have at least one item.
    An empty list has no block, so we return 0 by agreement.
    """
    if len(nums) == 0:  # @viz:empty-check
        return 0

    # current = best sum of a block that ends at the item we are looking at
    # best    = best sum we have seen anywhere so far
    current = nums[0]  # @viz:init
    best = nums[0]

    for i in range(1, len(nums)):  # @viz:loop
        # Either add nums[i] to the old block, or start a new block at nums[i].
        current = max(nums[i], current + nums[i])  # @viz:extend
        # Keep the best block seen so far.
        best = max(best, current)  # @viz:update-best

    return best  # @viz:done
