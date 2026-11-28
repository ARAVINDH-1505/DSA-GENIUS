/**
 * Return the array [1, 4, 9, ..., n * n]. For n <= 0, return an empty array.
 * In JavaScript, arrays live on the heap. The variable squares only holds a reference,
 * and the engine frees the array later, when nothing refers to it.
 */
export function buildSquares(n) {
  const squares = new Array(Math.max(n, 0)); // heap  @viz:alloc
  for (let i = 0; i < n; i++) { // i lives in this call's stack frame  @viz:loop
    squares[i] = (i + 1) * (i + 1); // @viz:store
  }
  return squares; // hand back the reference; the array stays on the heap  @viz:done
}
