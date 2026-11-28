def copies_when_growing(n):
    """A dynamic array starts with room for 1 item. When it is full and one more
    item arrives, it moves to a new block twice as big and copies every old item.
    Return the total number of item copies after n pushes (n >= 0).

    Moves happen when the array is full at capacity 1, 2, 4, 8, ...
    and another item still has to come in, so only for capacities below n.
    """
    copies = 0
    capacity = 1
    while capacity < n:  # a push arrives while the array is full at this capacity
        copies += capacity  # every item in the full array is copied
        capacity *= 2  # Python ints never overflow
    return copies
