/** Return a new array with every copy of val taken out. The order of the rest stays the same. */
export function removeValue(nums, val) {
  const result = [];
  for (const x of nums) {
    if (x !== val) {
      result.push(x); // a JavaScript array grows by itself when it runs out of room
    }
  }
  return result;
}
