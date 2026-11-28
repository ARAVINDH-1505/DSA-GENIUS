/**
 * Return the smallest whole number 1, 2, 3, ... that is NOT in nums.
 * Key fact: with n values, the answer is at most n + 1,
 * so we only need to remember which of 1..n are present.
 */
export function smallestMissingPositive(nums) {
  const n = nums.length;
  const present = new Array(n + 2).fill(false);
  for (const x of nums) {
    if (x >= 1 && x <= n) { // values outside 1..n can never be the answer
      present[x] = true;
    }
  }
  let answer = 1;
  while (present[answer]) {
    answer++;
  }
  return answer;
}
