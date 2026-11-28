import sys


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    nums = data[1:n + 1]  # keep them as words: we only print them again
    nums.reverse()
    # " ".join puts exactly one space between words, and none at the end.
    print(" ".join(nums))


main()
