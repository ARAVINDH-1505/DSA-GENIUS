import java.util.HashSet;
import java.util.Set;

public class Solution {
    /**
     * Walk from left to right. Return {v} for the first value v that we meet
     * for the second time, or an empty array if no value repeats.
     */
    public static int[] firstRepeat(int[] nums) {
        Set<Integer> seen = new HashSet<>(); // values we have met so far
        for (int x : nums) {
            // add() returns false when x was already in the set.
            if (!seen.add(x)) {
                return new int[] {x};
            }
        }
        return new int[0];
    }
}
