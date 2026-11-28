/** Return the sum of the decimal digits of n. A minus sign is ignored. */
export function digitSum(n) {
  let m = Math.abs(n); // JavaScript numbers can hold this safely
  let total = 0;
  while (m > 0) {
    total += m % 10; // the last digit
    m = Math.floor(m / 10); // drop the last digit
  }
  return total;
}
