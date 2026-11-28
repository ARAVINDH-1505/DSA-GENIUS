/**
 * Rebuild a tree from its preorder and inorder lists, and return its postorder list.
 * All values are different. We never need real tree nodes:
 * we write the postorder list while we work out the shape.
 */
export function buildAndPostorder(preorder, inorder) {
  // Where each value sits in the inorder list, so we can find it in one step.
  const where = new Map(inorder.map((value, i) => [value, i]));
  const result = [];
  let nextRoot = 0; // preorder lists roots in the order we need them

  // Handle the subtree whose values are inorder[lo..hi].
  function build(lo, hi) {
    if (lo > hi) return; // an empty subtree
    const root = preorder[nextRoot++];
    const mid = where.get(root);
    // Left of the root in inorder is the left subtree, and the rest is the right.
    build(lo, mid - 1);
    build(mid + 1, hi);
    // Postorder: the root comes after both subtrees.
    result.push(root);
  }

  build(0, inorder.length - 1);
  return result;
}
