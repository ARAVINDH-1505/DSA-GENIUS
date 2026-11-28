def remove_duplicates_sorted(nums):
    """nums is sorted. Return its values with every repeat removed, in order.

    Two positions move through a copy: `read` looks at every value,
    and `write` marks where the next new value goes.
    """
    result = list(nums)
    if not result:
        return []
    write = 1  # result[0] is always kept
    for read in range(1, len(result)):
        if result[read] != result[write - 1]:  # a new value (the list is sorted)
            result[write] = result[read]
            write += 1
    return result[:write]  # only the first `write` places hold the answer
