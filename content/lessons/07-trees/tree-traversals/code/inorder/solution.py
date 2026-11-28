class TreeNode:
    """One node of a binary tree."""

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def inorder_traversal(root):
    """Return the values in inorder order: the left subtree first, then the node, then the right subtree."""
    result = []
    walk(root, result)  # @viz:start
    return result  # @viz:done


def walk(node, result):  # @viz:call
    # Base case: an empty subtree adds nothing.
    if node is None:  # @viz:base-case
        return
    walk(node.left, result)  # @viz:go-left
    result.append(node.val)  # @viz:visit
    walk(node.right, result)  # @viz:go-right @viz:finish
