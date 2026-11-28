import java.util.HashMap;
import java.util.Map;

public class Solution {
    /**
     * Rebuild a tree from its preorder and inorder lists, and return its postorder list.
     * All values are different. We never need real tree nodes:
     * we write the postorder list while we work out the shape.
     */
    public static int[] buildAndPostorder(int[] preorder, int[] inorder) {
        Builder b = new Builder(preorder, inorder);
        b.build(0, inorder.length - 1);
        return b.out;
    }

    /** Everything the recursive helper needs, kept together in one place. */
    private static class Builder {
        final int[] preorder;
        final Map<Integer, Integer> where = new HashMap<>(); // value -> position in inorder
        final int[] out;
        int nextRoot = 0; // preorder lists roots in the order we need them
        int outSize = 0;

        Builder(int[] preorder, int[] inorder) {
            this.preorder = preorder;
            this.out = new int[preorder.length];
            for (int i = 0; i < inorder.length; i++) {
                where.put(inorder[i], i);
            }
        }

        /** Handle the subtree whose values are inorder[lo..hi]. */
        void build(int lo, int hi) {
            if (lo > hi) { // an empty subtree
                return;
            }
            int root = preorder[nextRoot++];
            int mid = where.get(root);
            // Left of the root in inorder is the left subtree, and the rest is the right.
            build(lo, mid - 1);
            build(mid + 1, hi);
            // Postorder: the root comes after both subtrees.
            out[outSize++] = root;
        }
    }
}
