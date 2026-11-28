/** Helper function: return true if the digits of x read the same both ways. */
function isPalindrome(x) { // @viz:call
  if (x < 0) { // the minus sign is only on the left, so it can never match  @viz:negative
    return false;
  }
  const original = x;
  let backwards = 0;
  while (x > 0) { // build the number backwards, one digit at a time  @viz:reverse
    backwards = backwards * 10 + (x % 10);
    x = Math.floor(x / 10);
  }
  return original === backwards; // this value goes back to the caller  @viz:compare
}

/** Return how many values in nums are palindromes. */
export function countPalindromes(nums) {
  let count = 0;
  for (const x of nums) { // @viz:loop
    if (isPalindrome(x)) { // call the helper and use its answer  @viz:ask
      count++; // @viz:count
    }
  }
  return count; // @viz:done
}
