import sys


def main():
    # There is no count at the start: we read until the input ends.
    data = sys.stdin.read().split()
    out = []
    for i in range(0, len(data) - 1, 2):  # step by 2: one pair at a time
        out.append(str(int(data[i]) + int(data[i + 1])))
    if out:
        # Join all answers with line breaks and print once (fast for big outputs).
        sys.stdout.write("\n".join(out) + "\n")


main()
