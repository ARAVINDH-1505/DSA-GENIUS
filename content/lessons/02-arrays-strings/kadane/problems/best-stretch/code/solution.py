def best_stretch_score(scores):
    """Return the largest total of one block of neighbouring days.

    Choosing no days is allowed. Then the total is 0.
    """
    best = 0      # choosing no days gives 0, so 0 is always possible
    current = 0   # best total of a block that ends today (or no block)

    for s in scores:
        # If the running total drops below 0, it can only hurt the next days.
        # So we drop it and start again from 0.
        current = max(0, current + s)
        best = max(best, current)

    return best
