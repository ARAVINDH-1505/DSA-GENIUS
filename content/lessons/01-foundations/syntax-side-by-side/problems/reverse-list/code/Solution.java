public class Solution {
    /**
     * Return a new array with the values of nums in reverse order.
     * We swap from both ends toward the middle.
     */
    public static int[] reverseArray(int[] nums) {
        int[] result = nums.clone(); // a copy, so the caller's array is not changed
        int left = 0, right = result.length - 1;
        while (left < right) {
            int temp = result[left]; // Java needs a helper variable to swap
            result[left] = result[right];
            result[right] = temp;
            left++;
            right--;
        }
        return result;
    }
}
