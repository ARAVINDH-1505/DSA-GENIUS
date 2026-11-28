/** Return a new array where item i is nums[0] + nums[1] + ... + nums[i]. */
export function runningTotals(nums) {
  const result = new Array(nums.length); // a new array on the heap
  let total = 0;
  for (let i = 0; i < nums.length; i++) {
    total += nums[i];
    result[i] = total;
  }
  return result;
}
