/** Return how many 1 digits n has in binary (n >= 0). */
export function countOnes(n) {
  let count = 0;
  while (n > 0) {
    count += n % 2; // the last binary digit is n % 2
    n = Math.floor(n / 2); // drop the last binary digit
  }
  return count;
}
