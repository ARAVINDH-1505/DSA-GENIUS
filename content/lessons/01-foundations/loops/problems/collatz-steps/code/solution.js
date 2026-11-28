/**
 * Return how many steps it takes to reach 1 (n >= 1).
 * One step: if n is even, halve it. If n is odd, change it to 3n + 1.
 * The value can climb to about 5.7 × 10^10 for starts up to one million.
 * JavaScript numbers hold whole numbers exactly up to about 9 × 10^15, so this is safe.
 */
export function collatzSteps(n) {
  let x = n;
  let steps = 0;
  while (x !== 1) {
    if (x % 2 === 0) {
      x = x / 2; // x is even, so this is a whole number
    } else {
      x = 3 * x + 1;
    }
    steps++;
  }
  return steps;
}
