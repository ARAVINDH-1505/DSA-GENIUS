def remove_value(nums, val):
    """Return a new list with every copy of val taken out. The order of the rest stays the same."""
    result = []
    for x in nums:
        if x != val:
            result.append(x)  # a Python list grows by itself when it runs out of room
    return result
