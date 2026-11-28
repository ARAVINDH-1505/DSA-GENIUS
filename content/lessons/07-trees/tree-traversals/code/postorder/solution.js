/** One node of a binary tree. */
export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Return the values in postorder order: the left subtree first, then the right subtree, then the node. */
export function postorderTraversal(root) {
  const result = [];
  walk(root, result); // @viz:start
  return result; // @viz:done
}

function walk(node, result) { // @viz:call
  // Base case: an empty subtree adds nothing.
  if (node === null) { // @viz:base-case
    return;
  }
  walk(node.left, result); // @viz:go-left
  walk(node.right, result); // @viz:go-right
  result.push(node.val); // @viz:visit
} // @viz:finish
