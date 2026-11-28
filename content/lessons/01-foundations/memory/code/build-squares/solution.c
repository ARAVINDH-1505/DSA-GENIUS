#include <stdlib.h>

/* Return the array {1, 4, 9, ..., n * n}. For n <= 0, return an empty array.
 * n is at most 46340, so n * n still fits in an int.
 *
 * The array must outlive this function, so it goes on the heap with malloc.
 * (A local array like "int squares[100];" lives on the stack and disappears
 * when the function returns. Returning it would be a serious bug.)
 * The caller must call free() on the result when done. */
int* buildSquares(int n, int* returnSize) {
    int count = n > 0 ? n : 0;
    int* squares = malloc(sizeof(int) * (size_t)(count > 0 ? count : 1));  /* heap */  // @viz:alloc
    for (int i = 0; i < count; i++) {  /* i lives in this call's stack frame */  // @viz:loop
        squares[i] = (i + 1) * (i + 1);  // @viz:store
    }
    *returnSize = count;
    return squares;  /* hand back the address; the array itself stays on the heap */  // @viz:done
}
