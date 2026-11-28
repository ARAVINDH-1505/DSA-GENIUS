import sys


def main():
    # Read ALL the input at once and split it into words.
    # This works whether the numbers are on one line or on many lines,
    # and it is much faster than calling input() many times.
    data = sys.stdin.read().split()  # @viz:read
    n = int(data[0])  # the first word says how many numbers follow  @viz:count
    total = 0
    biggest = None  # no number seen yet
    for i in range(1, n + 1):  # @viz:loop
        x = int(data[i])  # words are text, so turn each one into a number  @viz:take
        total += x  # @viz:add
        if biggest is None or x > biggest:  # @viz:compare
            biggest = x
    print(total)  # @viz:print-sum
    print("empty" if biggest is None else biggest)  # @viz:print-max


main()
