/** Helper: true if the digits of x (x >= 0) read the same both ways. */
function isPalindrome(x) {
  const original = x;
  let backwards = 0;
  while (x > 0) {
    backwards = backwards * 10 + (x % 10);
    x = Math.floor(x / 10);
  }
  return original === backwards;
}

/**
 * Return the smallest palindrome that is strictly bigger than n (n >= 0).
 * We try n + 1, n + 2, ... and ask the helper each time.
 */
export function nextPalindrome(n) {
  let candidate = n + 1;
  while (!isPalindrome(candidate)) {
    candidate++;
  }
  return candidate;
}
