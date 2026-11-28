#include <stdlib.h>

/* One node of a binary tree. */
struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

/* Return the number of nodes on the longest path from the root down to a leaf. */
int maxDepth(struct TreeNode* root) {
    /* Base case: an empty tree has depth 0. */
    if (root == NULL) {
        return 0;
    }
    /* The depth is 1 (for this node) plus the deeper of the two subtrees. */
    int left = maxDepth(root->left);
    int right = maxDepth(root->right);
    return 1 + (left > right ? left : right);
}
