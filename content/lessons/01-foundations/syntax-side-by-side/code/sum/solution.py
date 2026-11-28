# Python: no types are written, and blocks are shown by indentation (4 spaces).
def sum_array(nums):
    """Return the sum of all values in the list nums."""
    total = 0  # Python ints grow as big as needed, so they never overflow  @viz:start
    for x in nums:  # "for x in list" visits each item in order  @viz:loop
        total += x  # @viz:add
    return total  # @viz:done
