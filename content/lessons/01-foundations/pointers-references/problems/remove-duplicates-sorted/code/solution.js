/**
 * nums is sorted. Return its values with every repeat removed, in order.
 * Two positions move through a copy: read looks at every value,
 * and write marks where the next new value goes.
 */
export function removeDuplicatesSorted(nums) {
  if (nums.length === 0) {
    return [];
  }
  const result = [...nums];
  let write = 1; // result[0] is always kept
  for (let read = 1; read < result.length; read++) {
    if (result[read] !== result[write - 1]) { // a new value (the list is sorted)
      result[write] = result[read];
      write++;
    }
  }
  return result.slice(0, write); // only the first write places hold the answer
}
