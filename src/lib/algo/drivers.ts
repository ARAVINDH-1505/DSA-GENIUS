/**
 * Writes a small "driver" program for each language.
 * The driver reads all test cases from standard input, calls the student-facing function,
 * and prints one answer per line. So the solution files stay clean and readable.
 *
 * Calling conventions, per language:
 *   int[] param   C: (int* nums, int numsSize)   Java: int[]   Python: list   JS: array
 *   int[] return  C: int* f(..., int* returnSize), caller frees the array
 *   tree  param   C: struct TreeNode*            Java/Python/JS: TreeNode (defined in the solution file)
 *   long          C: long long                   Java: long
 *   bool          C: bool (stdbool.h)            Java: boolean
 */
import type { ReturnType, Signature } from "@/content/lessonSchema";

export function snakeCase(name: string): string {
  return name.replace(/([A-Z])/g, "_$1").toLowerCase();
}

const usesTree = (s: Signature) => s.params.some((p) => p.type === "tree");

// ---------- Python ----------

/**
 * Options used when the driver runs in the browser (Pyodide):
 *   inputText   - the test input, written into the program instead of read from standard input
 *   resultFile  - write answers to this file, so the student's own print() output stays separate
 *   catchErrors - an error in one case is reported as "ERROR: ..." and the other cases still run
 */
export type PythonDriverOptions = { inputText?: string; resultFile?: string; catchErrors?: boolean };

export function pythonDriver(sig: Signature, solutionDir: string, opts: PythonDriverOptions = {}): string {
  const reads = sig.params
    .map((p, i) => {
      switch (p.type) {
        case "int":
        case "long":
          return `        a${i} = int(nxt())`;
        case "bool":
          return `        a${i} = nxt() == "true"`;
        case "int[]":
          return `        a${i} = [int(nxt()) for _ in range(int(nxt()))]`;
        case "tree":
          return `        a${i} = build_tree([None if v == "N" else int(v) for v in (nxt() for _ in range(int(nxt())))])`;
      }
    })
    .join("\n");
  const args = sig.params.map((_, i) => `a${i}`).join(", ");
  const fmt: Record<ReturnType, string> = {
    int: "str(int(r))",
    long: "str(int(r))",
    bool: '"true" if r else "false"',
    "int[]": '" ".join([str(len(r))] + [str(int(v)) for v in r])',
  };
  return `import sys
sys.setrecursionlimit(100000)
sys.path.insert(0, ${JSON.stringify(solutionDir)})
import solution as S

TOKENS = (${opts.inputText !== undefined ? JSON.stringify(opts.inputText) : "sys.stdin.read()"}).split()
POS = 0

def nxt():
    global POS
    POS += 1
    return TOKENS[POS - 1]

${
  usesTree(sig)
    ? `def build_tree(vals):
    if not vals or vals[0] is None:
        return None
    root = S.TreeNode(vals[0])
    queue = [root]
    head, i = 0, 1
    while head < len(queue) and i < len(vals):
        node = queue[head]
        head += 1
        if vals[i] is not None:
            node.left = S.TreeNode(vals[i])
            queue.append(node.left)
        i += 1
        if i < len(vals) and vals[i] is not None:
            node.right = S.TreeNode(vals[i])
            queue.append(node.right)
        i += 1
    return root
`
    : ""
}
def main():
    out = []
    for _ in range(int(nxt())):
${reads}
${
  opts.catchErrors
    ? `        try:
            r = S.${snakeCase(sig.name)}(${args})
            out.append(${fmt[sig.returns]})
        except Exception as e:
            out.append("ERROR: " + type(e).__name__ + ": " + str(e).replace("\\n", " "))`
    : `        r = S.${snakeCase(sig.name)}(${args})
        out.append(${fmt[sig.returns]})`
}
${
  opts.resultFile
    ? `    with open(${JSON.stringify(opts.resultFile)}, "w") as f:
        f.write("\\n".join(out) + "\\n")`
    : `    sys.stdout.write("\\n".join(out) + "\\n")`
}

main()
`;
}

// ---------- JavaScript ----------

/** solutionUrl is a file:// URL to the solution module (the caller makes it with pathToFileURL). */
export function jsDriver(sig: Signature, solutionUrl: string): string {
  const reads = sig.params
    .map((p, i) => {
      switch (p.type) {
        case "int":
        case "long":
          return `  const a${i} = Number(nxt());`;
        case "bool":
          return `  const a${i} = nxt() === "true";`;
        case "int[]":
          return `  const a${i} = readIntArray();`;
        case "tree":
          return `  const a${i} = readTree();`;
      }
    })
    .join("\n");
  const args = sig.params.map((_, i) => `a${i}`).join(", ");
  const fmt: Record<ReturnType, string> = {
    int: "String(r)",
    long: "String(r)",
    bool: 'r ? "true" : "false"',
    "int[]": '[r.length, ...r].join(" ")',
  };
  return `import { readFileSync } from "node:fs";
import * as S from ${JSON.stringify(solutionUrl)};

const T = readFileSync(0, "utf8").split(/\\s+/).filter(Boolean);
let pos = 0;
const nxt = () => T[pos++];
const readIntArray = () => {
  const n = Number(nxt());
  const a = new Array(n);
  for (let i = 0; i < n; i++) a[i] = Number(nxt());
  return a;
};
${
  usesTree(sig)
    ? `const readTree = () => {
  const n = Number(nxt());
  const vals = [];
  for (let i = 0; i < n; i++) { const v = nxt(); vals.push(v === "N" ? null : Number(v)); }
  if (n === 0 || vals[0] === null) return null;
  const root = new S.TreeNode(vals[0]);
  const queue = [root];
  let head = 0, i = 1;
  while (head < queue.length && i < vals.length) {
    const node = queue[head++];
    if (vals[i] !== null) { node.left = new S.TreeNode(vals[i]); queue.push(node.left); }
    i++;
    if (i < vals.length && vals[i] !== null) { node.right = new S.TreeNode(vals[i]); queue.push(node.right); }
    i++;
  }
  return root;
};`
    : ""
}
const out = [];
const cases = Number(nxt());
for (let c = 0; c < cases; c++) {
${reads}
  const r = S.${sig.name}(${args});
  out.push(${fmt[sig.returns]});
}
process.stdout.write(out.join("\\n") + "\\n");
`;
}

// ---------- Java ----------

const JAVA_TYPE: Record<ReturnType, string> = { int: "int", long: "long", bool: "boolean", "int[]": "int[]" };

export function javaDriver(sig: Signature): string {
  const reads = sig.params
    .map((p, i) => {
      switch (p.type) {
        case "int":
          return `      int a${i} = Integer.parseInt(nxt());`;
        case "long":
          return `      long a${i} = Long.parseLong(nxt());`;
        case "bool":
          return `      boolean a${i} = nxt().equals("true");`;
        case "int[]":
          return `      int[] a${i} = readIntArray();`;
        case "tree":
          return `      TreeNode a${i} = readTree();`;
      }
    })
    .join("\n");
  const args = sig.params.map((_, i) => `a${i}`).join(", ");
  const fmt: Record<ReturnType, string> = {
    int: "sb.append(r)",
    long: "sb.append(r)",
    bool: 'sb.append(r ? "true" : "false")',
    "int[]": 'sb.append(r.length); for (int v : r) sb.append(" ").append(v)',
  };
  return `import java.io.*;
import java.util.*;

public class Main {
  static String[] T;
  static int pos = 0;

  static String nxt() { return T[pos++]; }

  static int[] readIntArray() {
    int n = Integer.parseInt(nxt());
    int[] a = new int[n];
    for (int i = 0; i < n; i++) a[i] = Integer.parseInt(nxt());
    return a;
  }
${
  usesTree(sig)
    ? `
  static TreeNode readTree() {
    int n = Integer.parseInt(nxt());
    Integer[] v = new Integer[n];
    for (int i = 0; i < n; i++) { String s = nxt(); v[i] = s.equals("N") ? null : Integer.valueOf(s); }
    if (n == 0 || v[0] == null) return null;
    TreeNode root = new TreeNode(v[0]);
    ArrayDeque<TreeNode> queue = new ArrayDeque<>();
    queue.add(root);
    int i = 1;
    while (!queue.isEmpty() && i < n) {
      TreeNode node = queue.poll();
      if (v[i] != null) { node.left = new TreeNode(v[i]); queue.add(node.left); }
      i++;
      if (i < n && v[i] != null) { node.right = new TreeNode(v[i]); queue.add(node.right); }
      i++;
    }
    return root;
  }
`
    : ""
}
  public static void main(String[] args) throws IOException {
    String all = new String(System.in.readAllBytes()).trim();
    T = all.isEmpty() ? new String[0] : all.split("\\\\s+");
    int cases = Integer.parseInt(nxt());
    StringBuilder sb = new StringBuilder();
    for (int c = 0; c < cases; c++) {
${reads}
      ${JAVA_TYPE[sig.returns]} r = Solution.${sig.name}(${args});
      ${fmt[sig.returns]};
      sb.append('\\n');
    }
    System.out.print(sb);
  }
}
`;
}

// ---------- C ----------

/**
 * solutionFile: path to include. Pass null to leave out the #include line; then the caller puts
 * the solution code in front of the driver (used for a code-run server that takes one file).
 */
export function cDriver(sig: Signature, solutionFile: string | null): string {
  const decls: string[] = [];
  const callArgs: string[] = [];
  const frees: string[] = [];
  sig.params.forEach((p, i) => {
    switch (p.type) {
      case "int":
        decls.push(`    int a${i} = atoi(nxt());`);
        callArgs.push(`a${i}`);
        break;
      case "long":
        decls.push(`    long long a${i} = atoll(nxt());`);
        callArgs.push(`a${i}`);
        break;
      case "bool":
        decls.push(`    bool a${i} = strcmp(nxt(), "true") == 0;`);
        callArgs.push(`a${i}`);
        break;
      case "int[]":
        decls.push(`    int n${i};\n    int* a${i} = read_int_array(&n${i});`);
        callArgs.push(`a${i}`, `n${i}`);
        frees.push(`    free(a${i});`);
        break;
      case "tree":
        decls.push(`    struct TreeNode* a${i} = read_tree();`);
        callArgs.push(`a${i}`);
        frees.push(`    free_tree(a${i});`);
        break;
    }
  });

  let call: string;
  switch (sig.returns) {
    case "int":
      call = `    int r = ${sig.name}(${callArgs.join(", ")});\n    printf("%d\\n", r);`;
      break;
    case "long":
      call = `    long long r = ${sig.name}(${callArgs.join(", ")});\n    printf("%lld\\n", r);`;
      break;
    case "bool":
      call = `    bool r = ${sig.name}(${callArgs.join(", ")});\n    printf("%s\\n", r ? "true" : "false");`;
      break;
    case "int[]":
      call =
        `    int rs = 0;\n    int* r = ${sig.name}(${[...callArgs, "&rs"].join(", ")});\n` +
        `    printf("%d", rs);\n    for (int k = 0; k < rs; k++) printf(" %d", r[k]);\n    printf("\\n");\n    free(r);`;
      break;
  }

  const needsArray = sig.params.some((p) => p.type === "int[]");
  return `/* Test driver. It includes the solution file directly. */
${solutionFile === null ? "/* The solution code is placed above this driver. */" : `#include ${JSON.stringify(solutionFile.replace(/\\/g, "/"))}`}
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

static char tok[64];

static const char* nxt(void) {
  if (scanf("%63s", tok) != 1) {
    fprintf(stderr, "Test input ended too early.\\n");
    exit(2);
  }
  return tok;
}
${
  needsArray
    ? `
static int* read_int_array(int* n) {
  *n = atoi(nxt());
  int* a = malloc(sizeof(int) * (size_t)(*n > 0 ? *n : 1));
  for (int i = 0; i < *n; i++) a[i] = atoi(nxt());
  return a;
}
`
    : ""
}${
  usesTree(sig)
    ? `
static struct TreeNode* make_node(int v) {
  struct TreeNode* node = malloc(sizeof(struct TreeNode));
  node->val = v;
  node->left = NULL;
  node->right = NULL;
  return node;
}

static struct TreeNode* read_tree(void) {
  int n = atoi(nxt());
  if (n == 0) return NULL;
  struct TreeNode** nodes = malloc(sizeof(struct TreeNode*) * (size_t)n);
  for (int i = 0; i < n; i++) {
    const char* s = nxt();
    nodes[i] = strcmp(s, "N") == 0 ? NULL : make_node(atoi(s));
  }
  struct TreeNode* root = nodes[0];
  if (root == NULL) { free(nodes); return NULL; }
  /* Real nodes, in level order, act as a queue of parents. */
  struct TreeNode** queue = malloc(sizeof(struct TreeNode*) * (size_t)n);
  int head = 0, tail = 0, i = 1;
  queue[tail++] = root;
  while (head < tail && i < n) {
    struct TreeNode* parent = queue[head++];
    parent->left = nodes[i++];
    if (parent->left) queue[tail++] = parent->left;
    if (i < n) {
      parent->right = nodes[i++];
      if (parent->right) queue[tail++] = parent->right;
    }
  }
  free(queue);
  free(nodes);
  return root;
}

static void free_tree(struct TreeNode* node) {
  if (node == NULL) return;
  free_tree(node->left);
  free_tree(node->right);
  free(node);
}
`
    : ""
}
int main(void) {
  int cases = atoi(nxt());
  for (int c = 0; c < cases; c++) {
${decls.join("\n")}
${call}
${frees.join("\n")}
  }
  return 0;
}
`;
}
