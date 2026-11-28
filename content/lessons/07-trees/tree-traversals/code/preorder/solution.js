/** One node of a binary tree. */
export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Return the values in preorder order: node first, then the left subtree, then the right subtree. */
export function preorderTraversal(root) {
  const result = [];
  walk(root, result); // @viz:start
  return result; // @viz:done
}

function walk(node, result) { // @viz:call
  // Base case: an empty subtree adds nothing.
  if (node === null) { // @viz:base-case
    return;
  }
  result.push(node.val); // @viz:visit
  walk(node.left, result); // @viz:go-left
  walk(node.right, result); // @viz:go-right
} // @viz:finish
