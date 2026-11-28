#include <stdlib.h>

/* One node of a binary tree. */
struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

/* Count the nodes, so we know how big the arrays must be. */
static int countNodes(struct TreeNode* node) {
    if (node == NULL) {
        return 0;
    }
    return 1 + countNodes(node->left) + countNodes(node->right);
}

/* Return the values level by level, from left to right in each level.
 * The caller must free the returned array. */
int* levelorderTraversal(struct TreeNode* root, int* returnSize) {
    int n = countNodes(root);
    int* result = malloc(sizeof(int) * (size_t)(n + 1));
    *returnSize = 0;
    if (root == NULL) {  // @viz:empty-check
        return result;
    }

    /* An array used as a queue: take from 'head', add at 'tail'.
     * Each node enters the queue once, so n places are enough. */
    struct TreeNode** queue = malloc(sizeof(struct TreeNode*) * (size_t)n);
    int head = 0, tail = 0;
    queue[tail++] = root;  // @viz:init

    while (head < tail) {  // @viz:loop
        struct TreeNode* node = queue[head++];  // @viz:dequeue
        result[(*returnSize)++] = node->val;  // @viz:visit
        /* Children go to the back of the queue, so the next level waits its turn. */
        if (node->left != NULL) {  // @viz:push-left
            queue[tail++] = node->left;
        }
        if (node->right != NULL) {  // @viz:push-right
            queue[tail++] = node->right;
        }
    }

    free(queue);
    return result;  // @viz:done
}
