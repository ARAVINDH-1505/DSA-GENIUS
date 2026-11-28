#include <stdlib.h>

/* C has no built-in hash set, so we sort instead.
 * We sort (value, position) pairs. Then all copies of a value sit together,
 * in order of position. For each value, its second copy is where it first repeats. */
struct Item {
    int value;
    int pos;
};

static int compareItems(const void* a, const void* b) {
    const struct Item* x = a;
    const struct Item* y = b;
    if (x->value != y->value) {
        return (x->value > y->value) - (x->value < y->value);
    }
    return (x->pos > y->pos) - (x->pos < y->pos);
}

/* Walk from left to right. Return [v] for the first value v that we meet
 * for the second time, or an empty array if no value repeats.
 * The caller must free the returned array. */
int* firstRepeat(int* nums, int numsSize, int* returnSize) {
    int* result = malloc(sizeof(int));
    *returnSize = 0;
    if (numsSize < 2) {
        return result;
    }

    struct Item* items = malloc(sizeof(struct Item) * (size_t)numsSize);
    for (int i = 0; i < numsSize; i++) {
        items[i].value = nums[i];
        items[i].pos = i;
    }
    qsort(items, (size_t)numsSize, sizeof(struct Item), compareItems);

    int bestPos = numsSize;  /* the earliest "second copy" position found so far */
    for (int i = 1; i < numsSize; i++) {
        /* items[i] is a second copy if the item before it has the same value
         * and is the first copy (the one before that is a different value). */
        if (items[i].value == items[i - 1].value && (i < 2 || items[i - 2].value != items[i].value)) {
            if (items[i].pos < bestPos) {
                bestPos = items[i].pos;
            }
        }
    }
    free(items);

    if (bestPos < numsSize) {
        result[0] = nums[bestPos];
        *returnSize = 1;
    }
    return result;
}
