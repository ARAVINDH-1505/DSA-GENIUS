public class Solution {
    /**
     * Return the smallest whole number 1, 2, 3, ... that is NOT in nums.
     * Key fact: with n values, the answer is at most n + 1,
     * so we only need to remember which of 1..n are present.
     */
    public static int smallestMissingPositive(int[] nums) {
        int n = nums.length;
        boolean[] present = new boolean[n + 2]; // Java fills it with false
        for (int x : nums) {
            if (x >= 1 && x <= n) { // values outside 1..n can never be the answer
                present[x] = true;
            }
        }
        int answer = 1;
        while (present[answer]) {
            answer++;
        }
        return answer;
    }
}
