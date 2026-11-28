import java.util.ArrayList;
import java.util.List;

/** One node of a binary tree. */
class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

public class Solution {
    /** Return the values in postorder order: the left subtree first, then the right subtree, then the node. */
    public static int[] postorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        walk(root, result);  // @viz:start
        return toArray(result);  // @viz:done
    }

    private static void walk(TreeNode node, List<Integer> result) {  // @viz:call
        // Base case: an empty subtree adds nothing.
        if (node == null) {  // @viz:base-case
            return;
        }
        walk(node.left, result);  // @viz:go-left
        walk(node.right, result);  // @viz:go-right
        result.add(node.val);  // @viz:visit
    }  // @viz:finish

    private static int[] toArray(List<Integer> list) {
        int[] out = new int[list.size()];
        for (int i = 0; i < out.length; i++) {
            out[i] = list.get(i);
        }
        return out;
    }
}
