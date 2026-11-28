def total_ones(n):
    """Return the total number of 1 digits in the binary forms of 0, 1, 2, ..., n.

    Idea: count one digit position at a time. Look at the digit worth 2**k
    in the numbers 0, 1, 2, ... It follows a repeating pattern:
    2**k zeros, then 2**k ones, then 2**k zeros, and so on.
    One full cycle is 2**(k + 1) numbers long and holds 2**k ones.
    """
    total = 0
    count = n + 1  # how many numbers we look at (0 to n)
    half = 1  # 2**k
    while half <= n:
        cycle = half * 2
        full_cycles = count // cycle
        total += full_cycles * half  # ones from the complete cycles
        left_over = count % cycle  # numbers in the last, unfinished cycle
        total += max(0, left_over - half)  # its ones come after the first `half` zeros
        half = cycle
    return total
