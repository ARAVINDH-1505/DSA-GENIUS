def to_binary(n):
    """Return the binary digits of n (n >= 0), most important digit first.

    Example: 13 -> [1, 1, 0, 1], because 13 = 8 + 4 + 1.
    """
    if n == 0:  # @viz:zero
        return [0]
    digits = []  # @viz:start
    while n > 0:  # @viz:loop
        digits.append(n % 2)  # the remainder is the next digit, from the right  @viz:remainder
        n //= 2  # whole-number division drops the remainder  @viz:halve
    digits.reverse()  # we found the digits right to left, so flip them  @viz:reverse
    return digits  # @viz:done
