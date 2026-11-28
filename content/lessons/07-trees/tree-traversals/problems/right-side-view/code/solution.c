#include <stdlib.h>

/* One node of a binary tree. */
struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

static int countNodes(struct TreeNode* node) {
    if (node == NULL) {
        return 0;
    }
    return 1 + countNodes(node->left) + countNodes(node->right);
}

/* Return the value you would see on each level when standing on the right side of the tree.
 * The caller must free the returned array. */
int* rightSideView(struct TreeNode* root, int* returnSize) {
    int n = countNodes(root);
    int* result = malloc(sizeof(int) * (size_t)(n + 1));
    *returnSize = 0;
    if (root == NULL) {
        return result;
    }

    /* An array used as a queue. Each node enters once, so n places are enough. */
    struct TreeNode** queue = malloc(sizeof(struct TreeNode*) * (size_t)n);
    int head = 0, tail = 0;
    queue[tail++] = root;

    while (head < tail) {
        int levelSize = tail - head;  /* how many nodes are on this level */
        for (int i = 0; i < levelSize; i++) {
            struct TreeNode* node = queue[head++];
            /* The last node of the level is the one you see from the right. */
            if (i == levelSize - 1) {
                result[(*returnSize)++] = node->val;
            }
            if (node->left != NULL) {
                queue[tail++] = node->left;
            }
            if (node->right != NULL) {
                queue[tail++] = node->right;
            }
        }
    }

    free(queue);
    return result;
}
