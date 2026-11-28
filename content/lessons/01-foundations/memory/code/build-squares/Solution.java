public class Solution {
    /**
     * Return the array {1, 4, 9, ..., n * n}. For n <= 0, return an empty array.
     * n is at most 46340, so n * n still fits in an int.
     *
     * In Java, "new" always puts the array on the heap. The variable squares on the
     * stack only holds a reference to it. Java's garbage collector frees the array
     * later, when nothing refers to it any more.
     */
    public static int[] buildSquares(int n) {
        int[] squares = new int[Math.max(n, 0)]; // heap  // @viz:alloc
        for (int i = 0; i < n; i++) { // i lives in this call's stack frame  // @viz:loop
            squares[i] = (i + 1) * (i + 1);  // @viz:store
        }
        return squares; // hand back the reference; the array stays on the heap  // @viz:done
    }
}
