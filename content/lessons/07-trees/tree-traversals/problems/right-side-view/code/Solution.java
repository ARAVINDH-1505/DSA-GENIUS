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
    /** Return the value you would see on each level when standing on the right side of the tree. */
    public static int[] rightSideView(TreeNode root) {
        List<Integer> result = new ArrayList<>();
        if (root != null) {
            ArrayDeque<TreeNode> queue = new ArrayDeque<>();
            queue.add(root);
            while (!queue.isEmpty()) {
                int levelSize = queue.size(); // how many nodes are on this level
                for (int i = 0; i < levelSize; i++) {
                    TreeNode node = queue.poll();
                    // The last node of the level is the one you see from the right.
                    if (i == levelSize - 1) {
                        result.add(node.val);
                    }
                    if (node.left != null) {
                        queue.add(node.left);
                    }
                    if (node.right != null) {
                        queue.add(node.right);
                    }
                }
            }
        }

        int[] out = new int[result.size()];
        for (int i = 0; i < out.length; i++) {
            out[i] = result.get(i);
        }
        return out;
    }
}
