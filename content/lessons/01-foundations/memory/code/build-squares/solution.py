def build_squares(n):
    """Return the list [1, 4, 9, ..., n * n]. For n <= 0, return an empty list.

    In Python, every list lives on the heap. The variable `squares` on the stack
    only holds a reference to it, so the list survives after this function returns.
    """
    squares = [0] * max(n, 0)  # ask for room for n values on the heap  @viz:alloc
    for i in range(n):  # i is a local variable in this call's stack frame  @viz:loop
        squares[i] = (i + 1) * (i + 1)  # @viz:store
    return squares  # hand back the reference; the list itself stays on the heap  @viz:done
