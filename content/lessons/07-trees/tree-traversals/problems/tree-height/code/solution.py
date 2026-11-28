class TreeNode:
    """One node of a binary tree."""

    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    """Return the number of nodes on the longest path from the root down to a leaf."""
    # Base case: an empty tree has depth 0.
    if root is None:
        return 0
    # The depth of this tree is 1 (for this node) plus the deeper of the two subtrees.
    # This is a postorder idea: we need both children's answers before we can answer for the node.
    return 1 + max(max_depth(root.left), max_depth(root.right))
