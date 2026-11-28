import sys


def main():
    data = sys.stdin.read().split()
    r, c = int(data[0]), int(data[1])
    # Build the grid: row i holds the c words after the first 2 + i * c words.
    grid = [data[2 + i * c: 2 + (i + 1) * c] for i in range(r)]
    out = []
    for j in range(c):  # each column of the input becomes a row of the output
        out.append(" ".join(grid[i][j] for i in range(r)))
    if r > 0 and c > 0:
        sys.stdout.write("\n".join(out) + "\n")


main()
