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
    /** Return the number of nodes on the longest path from the root down to a leaf. */
    public static int maxDepth(TreeNode root) {
        // Base case: an empty tree has depth 0.
        if (root == null) {
            return 0;
        }
        // The depth is 1 (for this node) plus the deeper of the two subtrees.
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}
