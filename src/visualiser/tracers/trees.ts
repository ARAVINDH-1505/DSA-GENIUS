/**
 * Tracers for the tree traversals lesson: preorder, inorder, postorder (recursive) and level order (queue).
 * The points match the @viz markers in content/lessons/07-trees/tree-traversals/code/.
 */
import type { LevelOrder } from "@/lib/algo/tree";
import type { VisualState } from "@/lib/visualLanguage";
import type { Recorder, TracerDef, TreeNodeView, TreeScene } from "../core/types";
import { parseTree } from "./parse";

const LIMITS = { maxNodes: 15, min: -999, max: 999 };

const SAMPLES = [
  { label: "Three levels", input: "[1, 2, 3, 4, 5, null, 6]" },
  { label: "Leans left", input: "[3, 2, null, 1]" },
  { label: "Right child only", input: "[1, null, 2, 3]" },
  { label: "Same values", input: "[2, 2, 2]" },
  { label: "One node", input: "[7]" },
  { label: "Empty", input: "[]" },
];

/** Turns a level-order list into nodes with ids. Ids follow level order, starting at 0. */
export function toTreeNodes(level: LevelOrder): { nodes: TreeNodeView[]; root: number | null } {
  if (level.length === 0 || level[0] === null) return { nodes: [], root: null };
  const nodes: TreeNodeView[] = [{ id: 0, value: level[0]!, left: null, right: null }];
  const queue = [0];
  let head = 0;
  let i = 1;
  while (head < queue.length && i < level.length) {
    const parent = nodes[queue[head++]!]!;
    const l = level[i++];
    if (l !== null && l !== undefined) {
      const id = nodes.length;
      nodes.push({ id, value: l, left: null, right: null });
      parent.left = id;
      queue.push(id);
    }
    if (i >= level.length) break;
    const r = level[i++];
    if (r !== null && r !== undefined) {
      const id = nodes.length;
      nodes.push({ id, value: r, left: null, right: null });
      parent.right = id;
      queue.push(id);
    }
  }
  return { nodes, root: 0 };
}

const listText = (values: number[]) => `[${values.join(", ")}]`;

// ---------- Recursive traversals ----------

type Order = "preorder" | "inorder" | "postorder";

const ORDER_INFO: Record<Order, { title: string; rule: string; seq: ("visit" | "left" | "right")[] }> = {
  preorder: { title: "Preorder", rule: "node, then left, then right", seq: ["visit", "left", "right"] },
  inorder: { title: "Inorder", rule: "left, then node, then right", seq: ["left", "visit", "right"] },
  postorder: { title: "Postorder", rule: "left, then right, then node", seq: ["left", "right", "visit"] },
};

function makeRecursiveTracer(order: Order): TracerDef<LevelOrder> {
  const info = ORDER_INFO[order];
  return {
    id: order,
    title: `${info.title} traversal`,
    view: "tree",
    points: ["start", "call", "base-case", "visit", "go-left", "go-right", "finish", "done"],
    complexity: { time: "O(n)", space: "O(h)" },
    spaceLabel: "calls on the stack",
    inputLabel: "Tree in level order",
    inputHelp: "Type the tree level by level, like [1, 2, 3, null, 4]. Use null for a missing child. Up to 15 nodes.",
    samples: SAMPLES,
    parse: (text) => parseTree(text, LIMITS),
    run(level: LevelOrder, rec: Recorder) {
      const { nodes, root } = toTreeNodes(level);
      const output: number[] = [];
      const written = new Set<number>();
      const stack: number[] = []; // node ids whose calls are waiting
      const frames: { fn: string; detail: string }[] = [{ fn: `${order}_traversal`, detail: "root" }];

      const snap = (current: number | null, currentState: VisualState = "compare"): TreeScene => {
        const marks: Partial<Record<number, VisualState>> = {};
        for (const id of stack) marks[id] = "visited";
        for (const id of written) marks[id] = "done";
        if (current !== null) marks[current] = currentState;
        return {
          kind: "tree",
          nodes: nodes.map((n) => ({ ...n })),
          root,
          marks,
          pointers: current !== null ? [{ name: "node", id: current }] : [],
          lists: [{ label: "Answer", values: [...output] }],
        };
      };
      const vars = (current: number | null) => [
        { name: "node", value: current === null ? "empty" : String(nodes[current]!.value) },
        { name: "answer", value: listText(output) },
      ];
      const emit = (point: string, caption: string, changed: string, current: number | null, state?: VisualState) =>
        rec.emit({ point, caption, changed, scene: snap(current, state), vars: vars(current), callStack: frames.map((f) => ({ ...f })) });

      emit(
        "start",
        root === null
          ? "The tree is empty. We still call walk once, with an empty node."
          : `We call walk on the root, ${nodes[root]!.value}. ${info.title} means: ${info.rule}.`,
        "The first call starts.",
        root,
      );

      const walk = (id: number | null, parent: number | null) => {
        rec.count(1); // the empty check
        if (id === null) {
          frames.push({ fn: "walk", detail: "empty" });
          rec.setSpace(frames.length - 1);
          emit(
            "base-case",
            "This child is empty, so the call returns at once. This is the base case.",
            "One call starts and ends.",
            parent,
            "pointer",
          );
          frames.pop();
          rec.setSpace(frames.length - 1);
          return;
        }
        const node = nodes[id]!;
        frames.push({ fn: "walk", detail: `node ${node.value}` });
        stack.push(id);
        rec.setSpace(frames.length - 1);
        emit("call", `We enter walk for node ${node.value}. It is not empty, so we go on.`, `A call for node ${node.value} is added to the call stack.`, id);

        for (const part of info.seq) {
          if (part === "visit") {
            rec.count(1);
            output.push(node.value);
            written.add(id);
            emit("visit", `We write ${node.value} to the answer. The answer is now ${listText(output)}.`, `${node.value} was added to the answer.`, id, "changed");
          } else if (part === "left") {
            emit(
              "go-left",
              node.left === null
                ? `Node ${node.value} has no left child. We still call walk on it, and that call ends at once.`
                : `Now we go down to the left child of ${node.value}, which is ${nodes[node.left]!.value}.`,
              "A new call is about to start.",
              id,
            );
            walk(node.left, id);
          } else {
            emit(
              "go-right",
              node.right === null
                ? `Node ${node.value} has no right child. We still call walk on it, and that call ends at once.`
                : `Now we go down to the right child of ${node.value}, which is ${nodes[node.right]!.value}.`,
              "A new call is about to start.",
              id,
            );
            walk(node.right, id);
          }
        }

        stack.pop();
        frames.pop();
        rec.setSpace(frames.length - 1);
        emit(
          "finish",
          parent === null
            ? `Node ${node.value} is finished. This was the root, so the whole tree is done.`
            : `Node ${node.value} is finished, so its call ends and we go back up to ${nodes[parent]!.value}.`,
          `The call for node ${node.value} was removed from the call stack.`,
          parent ?? id,
        );
      };

      walk(root, null);
      frames.length = 0;
      emit("done", `Every node has been visited. The ${order} list is ${listText(output)}.`, `We return ${listText(output)}.`, null);
      return output;
    },
  };
}

export const preorderTracer = makeRecursiveTracer("preorder");
export const inorderTracer = makeRecursiveTracer("inorder");
export const postorderTracer = makeRecursiveTracer("postorder");

// ---------- Level order ----------

export const levelorderTracer: TracerDef<LevelOrder> = {
  id: "levelorder",
  title: "Level order traversal",
  view: "tree",
  points: ["empty-check", "init", "loop", "dequeue", "visit", "push-left", "push-right", "done"],
  complexity: { time: "O(n)", space: "O(w)" },
  spaceLabel: "nodes in the queue",
  inputLabel: "Tree in level order",
  inputHelp: "Type the tree level by level, like [1, 2, 3, null, 4]. Use null for a missing child. Up to 15 nodes.",
  samples: SAMPLES,
  parse: (text) => parseTree(text, LIMITS),
  run(level: LevelOrder, rec: Recorder) {
    const { nodes, root } = toTreeNodes(level);
    const output: number[] = [];
    const written = new Set<number>();
    let queue: number[] = [];

    const snap = (current: number | null, state: VisualState = "compare"): TreeScene => {
      const marks: Partial<Record<number, VisualState>> = {};
      for (const id of queue) marks[id] = "visited";
      for (const id of written) marks[id] = "done";
      if (current !== null) marks[current] = state;
      return {
        kind: "tree",
        nodes: nodes.map((n) => ({ ...n })),
        root,
        marks,
        pointers: current !== null ? [{ name: "node", id: current }] : [],
        lists: [
          { label: "Queue (front first)", values: queue.map((id) => nodes[id]!.value) },
          { label: "Answer", values: [...output] },
        ],
      };
    };
    const vars = (current: number | null) => [
      { name: "node", value: current === null ? "none" : String(nodes[current]!.value) },
      { name: "queue", value: listText(queue.map((id) => nodes[id]!.value)) },
      { name: "answer", value: listText(output) },
    ];
    const emit = (point: string, caption: string, changed: string, current: number | null, state?: VisualState) =>
      rec.emit({ point, caption, changed, scene: snap(current, state), vars: vars(current), callStack: [] });

    rec.count(1);
    if (root === null) {
      emit("empty-check", "The tree is empty, so there is nothing to visit.", "Nothing changed.", null);
      emit("done", "The answer is an empty list.", "We return [].", null);
      return output;
    }
    emit("empty-check", `The tree is not empty. Its root is ${nodes[root]!.value}.`, "Nothing changed yet.", root);

    queue = [root];
    rec.setSpace(queue.length);
    emit("init", `We put the root, ${nodes[root]!.value}, into the queue.`, `${nodes[root]!.value} joined the queue.`, root, "pointer");

    while (queue.length > 0) {
      rec.count(1);
      emit("loop", `The queue has ${queue.length} node${queue.length === 1 ? "" : "s"}, so we keep going.`, "Nothing changed.", null);
      const id = queue[0]!;
      queue = queue.slice(1);
      rec.setSpace(queue.length);
      const node = nodes[id]!;
      emit("dequeue", `We take ${node.value} from the front of the queue.`, `${node.value} left the queue.`, id);
      rec.count(1);
      output.push(node.value);
      written.add(id);
      emit("visit", `We write ${node.value} to the answer. The answer is now ${listText(output)}.`, `${node.value} was added to the answer.`, id, "changed");

      if (node.left !== null) {
        queue = [...queue, node.left];
        rec.setSpace(queue.length);
        emit("push-left", `${node.value} has a left child, ${nodes[node.left]!.value}. It joins the back of the queue.`, `${nodes[node.left]!.value} joined the queue.`, id);
      } else {
        emit("push-left", `${node.value} has no left child, so nothing joins the queue.`, "Nothing changed.", id);
      }
      if (node.right !== null) {
        queue = [...queue, node.right];
        rec.setSpace(queue.length);
        emit("push-right", `${node.value} has a right child, ${nodes[node.right]!.value}. It joins the back of the queue.`, `${nodes[node.right]!.value} joined the queue.`, id);
      } else {
        emit("push-right", `${node.value} has no right child, so nothing joins the queue.`, "Nothing changed.", id);
      }
    }

    emit("done", `The queue is empty, so every node has been visited. The level order list is ${listText(output)}.`, `We return ${listText(output)}.`, null);
    return output;
  },
};
