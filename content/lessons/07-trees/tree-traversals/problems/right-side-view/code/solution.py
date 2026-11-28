from collections import deque


class TreeNode:
    """One node of a binary tree."""

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def right_side_view(root):
    """Return the value you would see on each level when standing on the right side of the tree."""
    result = []
    if root is None:
        return result

    queue = deque([root])
    while queue:
        level_size = len(queue)  # how many nodes are on this level
        for i in range(level_size):
            node = queue.popleft()
            # The last node of the level is the one you see from the right.
            if i == level_size - 1:
                result.append(node.val)
            if node.left is not None:
                queue.append(node.left)
            if node.right is not None:
                queue.append(node.right)

    return result
