public class Solution {
    private static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    /**
     * nums holds only 0, 1, and 2. Return a sorted copy, made in one pass with three positions.
     *   low:  everything before low is 0
     *   mid:  the value we are looking at now
     *   high: everything after high is 2
     */
    public static int[] sortColours(int[] nums) {
        int[] a = nums.clone();
        int low = 0, mid = 0, high = a.length - 1;
        while (mid <= high) {
            if (a[mid] == 0) {
                swap(a, low, mid);
                low++;
                mid++;
            } else if (a[mid] == 1) {
                mid++;
            } else { // a 2: send it to the back. Do not move mid: the value we got back is not checked yet.
                swap(a, mid, high);
                high--;
            }
        }
        return a;
    }
}
