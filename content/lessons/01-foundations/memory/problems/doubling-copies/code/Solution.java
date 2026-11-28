public class Solution {
    /**
     * A dynamic array starts with room for 1 item. When it is full and one more
     * item arrives, it moves to a new block twice as big and copies every old item.
     * Return the total number of item copies after n pushes (n >= 0).
     *
     * capacity must be a long: doubling 2^30 gives 2^31, which overflows an int.
     */
    public static long copiesWhenGrowing(int n) {
        long copies = 0;
        long capacity = 1;
        while (capacity < n) {   // a push arrives while the array is full at this capacity
            copies += capacity;  // every item in the full array is copied
            capacity *= 2;
        }
        return copies;
    }
}
