#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) {
        return 1;
    }
    if (r == 0 || c == 0) {
        return 0;  /* an empty grid prints nothing */
    }
    /* Store the grid in one long array: the value at row i, column j is at i * c + j. */
    int* grid = malloc(sizeof(int) * (size_t)r * (size_t)c);
    for (int k = 0; k < r * c; k++) {
        if (scanf("%d", &grid[k]) != 1) {
            free(grid);
            return 1;
        }
    }
    for (int j = 0; j < c; j++) {      /* each input column ... */
        for (int i = 0; i < r; i++) {  /* ... becomes an output row */
            printf(i == 0 ? "%d" : " %d", grid[i * c + j]);
        }
        printf("\n");
    }
    free(grid);
    return 0;
}
