def collatz_steps(n):
    """Return how many steps it takes to reach 1 (n >= 1).

    One step: if n is even, halve it. If n is odd, change it to 3n + 1.
    """
    steps = 0
    while n != 1:
        if n % 2 == 0:
            n //= 2
        else:
            n = 3 * n + 1  # can get much bigger than the start value
        steps += 1
    return steps
