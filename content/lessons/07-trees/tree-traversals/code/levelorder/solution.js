/** One node of a binary tree. */
export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Return the values level by level, from left to right in each level. */
export function levelorderTraversal(root) {
  const result = [];
  if (root === null) { // @viz:empty-check
    return result;
  }

  // We use an array as a queue: read from 'head', add at the end.
  // (Array.shift() would also work, but it is slow on long arrays.)
  const queue = [root]; // @viz:init
  let head = 0;
  while (head < queue.length) { // @viz:loop
    const node = queue[head++]; // @viz:dequeue
    result.push(node.val); // @viz:visit
    // Children go to the back of the queue, so the next level waits its turn.
    if (node.left !== null) { // @viz:push-left
      queue.push(node.left);
    }
    if (node.right !== null) { // @viz:push-right
      queue.push(node.right);
    }
  }

  return result; // @viz:done
}
