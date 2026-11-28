#include <stdlib.h>

/* Values are between -100000 and 100000, so a plain array can act as the lookup table. */
#define OFFSET 100000
#define TABLE_SIZE (2 * OFFSET + 1)

/* Everything the recursive helper needs, kept together in one place. */
struct Builder {
    const int* preorder;
    int nextRoot;  /* preorder lists roots in the order we need them */
    int* where;    /* where[value + OFFSET] = position of value in inorder */
    int* out;
    int outSize;
};

/* Handle the subtree whose values are inorder[lo..hi]. */
static void build(struct Builder* b, int lo, int hi) {
    if (lo > hi) {  /* an empty subtree */
        return;
    }
    int root = b->preorder[b->nextRoot++];
    int mid = b->where[root + OFFSET];
    /* Left of the root in inorder is the left subtree, and the rest is the right. */
    build(b, lo, mid - 1);
    build(b, mid + 1, hi);
    /* Postorder: the root comes after both subtrees. */
    b->out[b->outSize++] = root;
}

/* Rebuild a tree from its preorder and inorder lists, and return its postorder list.
 * All values are different. The caller must free the returned array. */
int* buildAndPostorder(int* preorder, int preorderSize, int* inorder, int inorderSize, int* returnSize) {
    struct Builder b;
    b.preorder = preorder;
    b.nextRoot = 0;
    b.where = malloc(sizeof(int) * TABLE_SIZE);
    b.out = malloc(sizeof(int) * (size_t)(preorderSize + 1));
    b.outSize = 0;

    for (int i = 0; i < inorderSize; i++) {
        b.where[inorder[i] + OFFSET] = i;
    }
    build(&b, 0, inorderSize - 1);

    free(b.where);
    *returnSize = b.outSize;
    return b.out;
}
