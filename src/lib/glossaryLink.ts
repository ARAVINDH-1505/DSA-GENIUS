/**
 * A remark plugin for MDX.
 * It finds the first plain-text use of each glossary term on a page
 * and wraps it in <T id="...">, so the student gets a tooltip.
 *
 * It skips code, headings, links, and text that is already inside <T>.
 * Terms that the writer already wrapped by hand are not wrapped again.
 */
import type { GlossaryTerm } from "@/content/schema";

/** A very small view of the Markdown syntax tree. We only touch what we need. */
type MdNode = {
  type: string;
  value?: string;
  name?: string | null;
  children?: MdNode[];
  attributes?: { type: string; name: string; value?: unknown }[];
};

const SKIP_TYPES = new Set(["code", "inlineCode", "heading", "link", "linkReference", "mdxjsEsm", "mdxFlowExpression", "mdxTextExpression"]);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type TermMatcher = { regex: RegExp; formToId: Map<string, string> };

export function buildMatcher(terms: GlossaryTerm[]): TermMatcher {
  const formToId = new Map<string, string>();
  for (const t of terms) {
    for (const form of [t.term, ...t.aliases]) formToId.set(form.toLowerCase(), t.id);
  }
  const forms = [...formToId.keys()].sort((a, b) => b.length - a.length).map(escapeRegex);
  // Word edges: no letter, digit, or dash right before or after the match.
  const regex = new RegExp(`(?<![\\w-])(${forms.join("|")})(?![\\w-])`, "gi");
  return { regex, formToId };
}

function isTElement(node: MdNode): boolean {
  return (node.type === "mdxJsxTextElement" || node.type === "mdxJsxFlowElement") && node.name === "T";
}

function collectManualIds(node: MdNode, out: Set<string>): void {
  if (isTElement(node)) {
    const idAttr = node.attributes?.find((a) => a.name === "id");
    if (typeof idAttr?.value === "string") out.add(idAttr.value);
  }
  node.children?.forEach((c) => collectManualIds(c, out));
}

function makeT(id: string, text: string): MdNode {
  return {
    type: "mdxJsxTextElement",
    name: "T",
    attributes: [{ type: "mdxJsxAttribute", name: "id", value: id }],
    children: [{ type: "text", value: text }],
  };
}

/** Splits one text node into text and <T> nodes. Only links terms not linked yet. */
export function linkText(value: string, matcher: TermMatcher, linked: Set<string>): MdNode[] {
  const out: MdNode[] = [];
  let last = 0;
  matcher.regex.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = matcher.regex.exec(value)) !== null) {
    const id = matcher.formToId.get(m[0].toLowerCase());
    if (!id || linked.has(id)) continue;
    linked.add(id);
    if (m.index > last) out.push({ type: "text", value: value.slice(last, m.index) });
    out.push(makeT(id, m[0]));
    last = m.index + m[0].length;
  }
  if (out.length === 0) return [{ type: "text", value }];
  if (last < value.length) out.push({ type: "text", value: value.slice(last) });
  return out;
}

function walk(node: MdNode, matcher: TermMatcher, linked: Set<string>): void {
  if (!node.children) return;
  const next: MdNode[] = [];
  for (const child of node.children) {
    if (child.type === "text" && typeof child.value === "string") {
      next.push(...linkText(child.value, matcher, linked));
    } else {
      if (!SKIP_TYPES.has(child.type) && !isTElement(child)) walk(child, matcher, linked);
      next.push(child);
    }
  }
  node.children = next;
}

/** Use as: remarkPlugins: [[remarkGlossary, { terms }]] */
export function remarkGlossary(options: { terms: GlossaryTerm[] }) {
  const matcher = buildMatcher(options.terms);
  return (tree: MdNode) => {
    const linked = new Set<string>();
    collectManualIds(tree, linked);
    walk(tree, matcher, linked);
  };
}

/** Finds every <T id="..."> in raw MDX text. Used by the validator. */
export function findManualTermIds(source: string): string[] {
  return [...source.matchAll(/<T\s+id=["']([^"']+)["']/g)].map((m) => m[1]!);
}
