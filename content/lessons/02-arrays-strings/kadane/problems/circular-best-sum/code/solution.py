def max_circular_sum(nums):
    """Return the largest sum of a non-empty block when the list is a circle.

    A block may wrap from the end back to the start.
    An empty list has no block, so we return 0 by agreement.
    """
    if len(nums) == 0:
        return 0

    total = 0
    cur_max, best_max = 0, nums[0]  # Kadane for the largest block
    cur_min, best_min = 0, nums[0]  # Kadane for the smallest block

    for x in nums:
        total += x
        cur_max = max(x, cur_max + x)
        best_max = max(best_max, cur_max)
        cur_min = min(x, cur_min + x)
        best_min = min(best_min, cur_min)

    # If every item is negative, the wrap-around block would be empty. That is not allowed.
    if best_max < 0:
        return best_max

    # A wrap-around block is everything except one middle block.
    # It is largest when the middle block we leave out is the smallest.
    return max(best_max, total - best_min)
