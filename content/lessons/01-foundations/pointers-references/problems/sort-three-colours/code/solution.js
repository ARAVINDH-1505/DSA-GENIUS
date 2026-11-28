/**
 * nums holds only 0, 1, and 2. Return a sorted copy, made in one pass with three positions.
 *   low:  everything before low is 0
 *   mid:  the value we are looking at now
 *   high: everything after high is 2
 */
export function sortColours(nums) {
  const a = [...nums];
  let low = 0;
  let mid = 0;
  let high = a.length - 1;
  while (mid <= high) {
    if (a[mid] === 0) {
      [a[low], a[mid]] = [a[mid], a[low]];
      low++;
      mid++;
    } else if (a[mid] === 1) {
      mid++;
    } else { // a 2: send it to the back. Do not move mid: the value we got back is not checked yet.
      [a[mid], a[high]] = [a[high], a[mid]];
      high--;
    }
  }
  return a;
}
