// @ts-check
/**
 * Test logic for JavaScript solutions. Shared by the browser worker (js-worker.mjs)
 * and the unit tests (tests/runner.test.ts), so both use exactly the same code.
 *
 * Answers are written in the same text format as the other languages:
 *   int/long -> "5", bool -> "true"/"false", int[] -> "n v1 v2 ...".
 */

/**
 * Builds a tree from a level-order list (null = no child), using the student's TreeNode class.
 * @param {any} TreeNode
 * @param {(number|null)[]} vals
 */
export function buildTree(TreeNode, vals) {
  if (!vals.length || vals[0] === null) return null;
  const root = new TreeNode(vals[0]);
  const queue = [root];
  let head = 0;
  let i = 1;
  while (head < queue.length && i < vals.length) {
    const node = queue[head++];
    if (vals[i] !== null) {
      node.left = new TreeNode(vals[i]);
      queue.push(node.left);
    }
    i++;
    if (i < vals.length && vals[i] !== null) {
      node.right = new TreeNode(vals[i]);
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

/**
 * Writes an answer in the shared text format, or explains why it has the wrong type.
 * @param {string} type
 * @param {unknown} value
 */
export function encodeAnswer(type, value) {
  switch (type) {
    case "int":
    case "long":
      if (typeof value === "bigint") return value.toString();
      if (typeof value !== "number" || !Number.isInteger(value)) return `WRONG TYPE: expected a whole number, got ${describe(value)}`;
      return String(value);
    case "bool":
      if (typeof value !== "boolean") return `WRONG TYPE: expected true or false, got ${describe(value)}`;
      return value ? "true" : "false";
    case "int[]":
      if (!Array.isArray(value) || !value.every((v) => typeof v === "number" && Number.isInteger(v))) {
        return `WRONG TYPE: expected an array of whole numbers, got ${describe(value)}`;
      }
      return [value.length, ...value].join(" ");
    default:
      return `WRONG TYPE: unknown answer type ${type}`;
  }
}

/** @param {unknown} v */
function describe(v) {
  try {
    const s = JSON.stringify(v);
    return s === undefined ? String(v) : s.length > 60 ? `${s.slice(0, 60)}…` : s;
  } catch {
    return String(v);
  }
}

/**
 * Runs every case against the student's module. One failing case does not stop the others.
 * @param {Record<string, any>} mod the student's module
 * @param {{ name: string, params: { name: string, type: string }[], returns: string }} signature
 * @param {{ input: unknown[] }[]} cases
 * @returns {string[]} one answer line per case
 */
export function runCases(mod, signature, cases) {
  const fn = mod[signature.name];
  if (typeof fn !== "function") {
    const msg = `ERROR: Your code must export a function named ${signature.name}.`;
    return cases.map(() => msg);
  }
  const needsTree = signature.params.some((p) => p.type === "tree");
  if (needsTree && typeof mod.TreeNode !== "function") {
    const msg = "ERROR: Your code must export the TreeNode class.";
    return cases.map(() => msg);
  }
  return cases.map((c) => {
    try {
      // A fresh copy of the input, so one case cannot change the next.
      const args = structuredClone(c.input).map((/** @type {any} */ arg, /** @type {number} */ i) =>
        signature.params[i]?.type === "tree" ? buildTree(mod.TreeNode, arg) : arg,
      );
      return encodeAnswer(signature.returns, fn(...args));
    } catch (err) {
      const e = /** @type {Error} */ (err);
      return `ERROR: ${e?.name ?? "Error"}: ${e?.message ?? String(err)}`;
    }
  });
}

/**
 * Turns console.log arguments into text, roughly like a browser console.
 * @param {unknown[]} args
 */
export function formatArgs(args) {
  return args
    .map((a) => {
      if (typeof a === "string") return a;
      if (a instanceof Error) return `${a.name}: ${a.message}`;
      try {
        return JSON.stringify(a);
      } catch {
        return String(a);
      }
    })
    .join(" ");
}

/**
 * Prepares a whole program for the browser. Programs read input the Node.js way:
 *   import { readFileSync } from "node:fs";  ...  readFileSync(0, "utf8")
 * The browser has no files, so that import is swapped for a stand-in that returns
 * the input text stored in self.__stdinText.
 * @param {string} code
 */
export function toBrowserSource(code) {
  return String(code).replace(
    /import\s*\{\s*readFileSync\s*\}\s*from\s*["'](?:node:)?fs["'];?/g,
    "const readFileSync = () => self.__stdinText;",
  );
}
