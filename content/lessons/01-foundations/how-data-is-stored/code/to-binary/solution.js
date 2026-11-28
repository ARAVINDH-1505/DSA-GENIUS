/**
 * Return the binary digits of n (n >= 0), most important digit first.
 * Example: 13 -> [1, 1, 0, 1], because 13 = 8 + 4 + 1.
 */
export function toBinary(n) {
  if (n === 0) { // @viz:zero
    return [0];
  }
  const digits = []; // @viz:start
  while (n > 0) { // @viz:loop
    digits.push(n % 2); // the remainder is the next digit, from the right  @viz:remainder
    n = Math.floor(n / 2); // "/" in JavaScript keeps the fraction, so we round down  @viz:halve
  }
  digits.reverse(); // we found the digits right to left, so flip them  @viz:reverse
  return digits; // @viz:done
}
