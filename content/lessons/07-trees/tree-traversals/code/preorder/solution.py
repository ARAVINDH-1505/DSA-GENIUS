class TreeNode:
    """One node of a binary tree."""

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def preorder_traversal(root):
    """Return the values in preorder order: node first, then the left subtree, then the right subtree."""
    result = []
    walk(root, result)  # @viz:start
    return result  # @viz:done


def walk(node, result):  # @viz:call
    # Base case: an empty subtree adds nothing.
    if node is None:  # @viz:base-case
        return
    result.append(node.val)  # @viz:visit
    walk(node.left, result)  # @viz:go-left
    walk(node.right, result)  # @viz:go-right @viz:finish
