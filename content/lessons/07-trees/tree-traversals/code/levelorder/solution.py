from collections import deque


class TreeNode:
    """One node of a binary tree."""

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def levelorder_traversal(root):
    """Return the values level by level, from left to right in each level."""
    result = []
    if root is None:  # @viz:empty-check
        return result

    # A queue gives nodes back in the same order we put them in.
    queue = deque([root])  # @viz:init
    while queue:  # @viz:loop
        node = queue.popleft()  # @viz:dequeue
        result.append(node.val)  # @viz:visit
        # Children go to the back of the queue, so the next level waits its turn.
        if node.left is not None:  # @viz:push-left
            queue.append(node.left)
        if node.right is not None:  # @viz:push-right
            queue.append(node.right)

    return result  # @viz:done
