/**
 * Swap two places of an array. The array is passed as a reference,
 * so this changes the caller's array (no return value needed).
 */
function swap(items, i, j) {
  const temp = items[i];
  items[i] = items[j];
  items[j] = temp;
}

/**
 * Return a copy of nums with every 0 moved to the end.
 * The other values keep their order.
 */
export function moveZeros(nums) {
  const result = [...nums]; // a copy, so the caller's array is not changed  @viz:copy
  let write = 0; // the next place for a non-zero value
  for (let read = 0; read < result.length; read++) { // @viz:loop
    if (result[read] !== 0) { // @viz:check
      swap(result, write, read); // @viz:swap
      write++;
    }
  }
  return result; // @viz:done
}
