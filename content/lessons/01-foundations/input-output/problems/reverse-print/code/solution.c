#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) {
        return 1;
    }
    int* nums = malloc(sizeof(int) * (size_t)(n > 0 ? n : 1));
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &nums[i]) != 1) {
            free(nums);
            return 1;
        }
    }
    for (int i = n - 1; i >= 0; i--) {
        /* Print a space before every number except the first one we print. */
        printf(i == n - 1 ? "%d" : " %d", nums[i]);
    }
    printf("\n");
    free(nums);
    return 0;
}
