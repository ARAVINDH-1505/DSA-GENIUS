import java.util.ArrayDeque;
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
    /** Return the values level by level, from left to right in each level. */
    public static int[] levelorderTraversal(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root == null) {  // @viz:empty-check
            return new int[0];
        }

        // A queue gives nodes back in the same order we put them in.
        ArrayDeque<TreeNode> queue = new ArrayDeque<>();
        queue.add(root);  // @viz:init
        while (!queue.isEmpty()) {  // @viz:loop
            TreeNode node = queue.poll();  // @viz:dequeue
            result.add(node.val);  // @viz:visit
            // Children go to the back of the queue, so the next level waits its turn.
            if (node.left != null) {  // @viz:push-left
                queue.add(node.left);
            }
            if (node.right != null) {  // @viz:push-right
                queue.add(node.right);
            }
        }

        int[] out = new int[result.size()];
        for (int i = 0; i < out.length; i++) {
            out[i] = result.get(i);
        }
        return out;  // @viz:done
    }
}
