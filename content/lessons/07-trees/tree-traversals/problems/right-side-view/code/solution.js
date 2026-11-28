/** One node of a binary tree. */
export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Return the value you would see on each level when standing on the right side of the tree. */
export function rightSideView(root) {
  const result = [];
  if (root === null) {
    return result;
  }

  let level = [root];
  while (level.length > 0) {
    // The last node of the level is the one you see from the right.
    result.push(level[level.length - 1].val);
    const next = [];
    for (const node of level) {
      if (node.left !== null) next.push(node.left);
      if (node.right !== null) next.push(node.right);
    }
    level = next;
  }

  return result;
}
