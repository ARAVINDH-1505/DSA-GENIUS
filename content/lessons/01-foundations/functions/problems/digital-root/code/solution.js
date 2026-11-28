/** Helper: the sum of the decimal digits of n (n >= 0). */
function digitSum(n) {
  let total = 0;
  while (n > 0) {
    total += n % 10;
    n = Math.floor(n / 10);
  }
  return total;
}

/** Keep adding the digits of n until only one digit is left (n >= 0). */
export function digitalRoot(n) {
  while (n >= 10) {
    n = digitSum(n); // the helper does one round of adding
  }
  return n;
}
