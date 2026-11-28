#include <stdlib.h>

/* One node of a binary tree. */
struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

/* Count the nodes, so we know how big the result array must be. */
static int countNodes(struct TreeNode* node) {
    if (node == NULL) {
        return 0;
    }
    return 1 + countNodes(node->left) + countNodes(node->right);
}

static void walk(struct TreeNode* node, int* result, int* size) {  // @viz:call
    /* Base case: an empty subtree adds nothing. */
    if (node == NULL) {  // @viz:base-case
        return;
    }
    walk(node->left, result, size);  // @viz:go-left
    result[(*size)++] = node->val;  // @viz:visit
    walk(node->right, result, size);  // @viz:go-right
}  // @viz:finish

/* Return the values in inorder order: the left subtree first, then the node, then the right subtree.
 * The caller must free the returned array. */
int* inorderTraversal(struct TreeNode* root, int* returnSize) {
    int* result = malloc(sizeof(int) * (size_t)(countNodes(root) + 1));
    *returnSize = 0;
    walk(root, result, returnSize);  // @viz:start
    return result;  // @viz:done
}
