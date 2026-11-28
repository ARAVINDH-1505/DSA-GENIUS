/**
 * Starter code for the editor, made from a function signature.
 * The student fills in the body. Tree problems also get the TreeNode definition,
 * because the test driver builds trees with it.
 */
import type { Language, ParamType, ReturnType, Signature } from "@/content/lessonSchema";
import { snakeCase } from "@/lib/algo/drivers";

const usesTree = (s: Signature) => s.params.some((p) => p.type === "tree");

const C_PARAM: Record<ParamType, (n: string) => string> = {
  int: (n) => `int ${n}`,
  long: (n) => `long long ${n}`,
  bool: (n) => `bool ${n}`,
  "int[]": (n) => `int* ${n}, int ${n}Size`,
  tree: (n) => `struct TreeNode* ${n}`,
};
const C_RETURN: Record<ReturnType, string> = { int: "int", long: "long long", bool: "bool", "int[]": "int*" };
const C_DEFAULT: Record<ReturnType, string> = { int: "0", long: "0", bool: "false", "int[]": "NULL" };

const JAVA_PARAM: Record<ParamType, string> = { int: "int", long: "long", bool: "boolean", "int[]": "int[]", tree: "TreeNode" };
const JAVA_RETURN: Record<ReturnType, string> = { int: "int", long: "long", bool: "boolean", "int[]": "int[]" };
const JAVA_DEFAULT: Record<ReturnType, string> = { int: "0", long: "0", bool: "false", "int[]": "new int[0]" };

const PY_DEFAULT: Record<ReturnType, string> = { int: "0", long: "0", bool: "False", "int[]": "[]" };
const JS_DEFAULT: Record<ReturnType, string> = { int: "0", long: "0", bool: "false", "int[]": "[]" };

export function starterCode(sig: Signature, lang: Language): string {
  const names = sig.params.map((p) => p.name);
  switch (lang) {
    case "python":
      return `${
        usesTree(sig)
          ? `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


`
          : ""
      }def ${snakeCase(sig.name)}(${names.join(", ")}):
    # Write your code here.
    return ${PY_DEFAULT[sig.returns]}
`;
    case "js":
      return `${
        usesTree(sig)
          ? `export class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

`
          : ""
      }export function ${sig.name}(${names.join(", ")}) {
  // Write your code here.
  return ${JS_DEFAULT[sig.returns]};
}
`;
    case "java":
      return `import java.util.*;

${
  usesTree(sig)
    ? `class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }
}

`
    : ""
}public class Solution {
    public static ${JAVA_RETURN[sig.returns]} ${sig.name}(${sig.params.map((p) => `${JAVA_PARAM[p.type]} ${p.name}`).join(", ")}) {
        // Write your code here.
        return ${JAVA_DEFAULT[sig.returns]};
    }
}
`;
    case "c": {
      const params = sig.params.map((p) => C_PARAM[p.type](p.name));
      if (sig.returns === "int[]") params.push("int* returnSize");
      return `#include <stdbool.h>
#include <stdlib.h>

${
  usesTree(sig)
    ? `struct TreeNode {
    int val;
    struct TreeNode* left;
    struct TreeNode* right;
};

`
    : ""
}${sig.returns === "int[]" ? "/* Return an array made with malloc, and set *returnSize to its length. */\n" : ""}${C_RETURN[sig.returns]} ${sig.name}(${params.join(", ")}) {
    /* Write your code here. */
${sig.returns === "int[]" ? "    *returnSize = 0;\n" : ""}    return ${C_DEFAULT[sig.returns]};
}
`;
    }
  }
}

/** Small programs for the playground, one per language. */
export const PLAYGROUND_STARTERS: Record<Language, string> = {
  python: `# Read a line of input, then print a greeting.
name = input("")
print("Hello,", name)

# Try changing the numbers below.
numbers = [5, 3, 8, 1]
print("Sorted:", sorted(numbers))
`,
  js: `// readLine() gives the next line of the input box.
const name = readLine();
console.log("Hello,", name);

// Try changing the numbers below.
const numbers = [5, 3, 8, 1];
console.log("Sorted:", [...numbers].sort((a, b) => a - b));
`,
  c: `#include <stdio.h>

int main(void) {
    char name[100];
    if (scanf("%99s", name) == 1) {
        printf("Hello, %s\\n", name);
    }
    int numbers[] = {5, 3, 8, 1};
    int sum = 0;
    for (int i = 0; i < 4; i++) {
        sum += numbers[i];
    }
    printf("Sum: %d\\n", sum);
    return 0;
}
`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        if (in.hasNext()) {
            System.out.println("Hello, " + in.next());
        }
        int[] numbers = {5, 3, 8, 1};
        Arrays.sort(numbers);
        System.out.println("Sorted: " + Arrays.toString(numbers));
    }
}
`,
};

/**
 * Starter code for a whole program that reads input and prints output ("io" problems).
 * Each one shows the usual fast way to read all input in that language.
 */
export const IO_STARTERS: Record<Language, string> = {
  python: `import sys

# Read all the input as a list of words (numbers are words too).
data = sys.stdin.read().split()

# Write your code here. Use print() for the output.
`,
  js: `import { readFileSync } from "node:fs";

// Read all the input as a list of words (numbers are words too).
const data = readFileSync(0, "utf8").split(/\s+/).filter(Boolean);

// Write your code here. Use console.log() for the output.
`,
  java: `import java.io.*;
import java.util.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();

        // Write your code here. Read lines with in.readLine().

        System.out.print(out);
    }
}
`,
  c: `#include <stdio.h>

int main(void) {
    /* Write your code here. Read numbers with scanf("%d", &x). */
    return 0;
}
`,
};
