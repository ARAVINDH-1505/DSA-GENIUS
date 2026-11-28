/** One node of a binary tree. */
export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Return the number of nodes on the longest path from the root down to a leaf. */
export function maxDepth(root) {
  // Base case: an empty tree has depth 0.
  if (root === null) {
    return 0;
  }
  // The depth is 1 (for this node) plus the deeper of the two subtrees.
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
