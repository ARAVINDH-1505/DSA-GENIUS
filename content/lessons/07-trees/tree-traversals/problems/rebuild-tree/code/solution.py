def build_and_postorder(preorder, inorder):
    """Rebuild a tree from its preorder and inorder lists, and return its postorder list.

    All values are different. We never need to create real tree nodes:
    we can write the postorder list while we work out the shape.
    """
    # Where each value sits in the inorder list, so we can find it in one step.
    where = {value: i for i, value in enumerate(inorder)}
    result = []
    next_root = 0  # preorder lists roots in the order we need them

    def build(lo, hi):
        """Handle the subtree whose values are inorder[lo..hi]."""
        nonlocal next_root
        if lo > hi:  # an empty subtree
            return
        root = preorder[next_root]
        next_root += 1
        mid = where[root]
        # Everything left of the root in inorder is the left subtree, and the rest is the right.
        build(lo, mid - 1)
        build(mid + 1, hi)
        # Postorder: the root comes after both subtrees.
        result.append(root)

    build(0, len(inorder) - 1)
    return result
