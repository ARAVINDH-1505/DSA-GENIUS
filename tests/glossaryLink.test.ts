import { describe, expect, it } from "vitest";
import { buildMatcher, findManualTermIds, linkText, remarkGlossary } from "@/lib/glossaryLink";
import type { GlossaryTerm } from "@/content/schema";

const terms: GlossaryTerm[] = [
  { id: "array", term: "array", aliases: ["arrays"], short: "A row of items.", seeAlso: [] },
  { id: "binary-search", term: "binary search", aliases: [], short: "Halving search.", seeAlso: [] },
  { id: "searching", term: "searching", aliases: ["search"], short: "Finding items.", seeAlso: [] },
];

type N = { type: string; value?: string; name?: string; children?: N[]; attributes?: { name: string; value?: unknown }[] };

describe("linkText", () => {
  it("links only the first use of each term", () => {
    const out = linkText("An array and another array.", buildMatcher(terms), new Set()) as N[];
    expect(out.filter((n) => n.name === "T")).toHaveLength(1);
    expect(out.map((n) => n.value ?? n.children?.[0]?.value).join("")).toBe("An array and another array.");
  });

  it("prefers the longest term", () => {
    const out = linkText("Use binary search now.", buildMatcher(terms), new Set()) as N[];
    const t = out.find((n) => n.name === "T");
    expect(t?.attributes?.[0]?.value).toBe("binary-search");
  });

  it("does not match inside other words", () => {
    const out = linkText("subarrays", buildMatcher(terms), new Set());
    expect(out).toEqual([{ type: "text", value: "subarrays" }]);
  });
});

describe("remarkGlossary", () => {
  it("skips headings and code, and respects manual <T>", () => {
    const tree: N = {
      type: "root",
      children: [
        { type: "heading", children: [{ type: "text", value: "array" }] },
        { type: "paragraph", children: [{ type: "inlineCode", value: "array" }] },
        {
          type: "paragraph",
          children: [
            {
              type: "mdxJsxTextElement",
              name: "T",
              attributes: [{ name: "id", value: "searching" }],
              children: [{ type: "text", value: "search" }],
            },
            { type: "text", value: " an array, then search again." },
          ],
        },
      ],
    };
    remarkGlossary({ terms })(tree as never);
    expect(tree.children![0]!.children![0]).toEqual({ type: "text", value: "array" });
    const para = tree.children![2]!.children!;
    // Manual "search" + automatic "array". The second "search" is not linked again.
    expect(para.filter((n) => n.name === "T")).toHaveLength(2);
  });
});

describe("findManualTermIds", () => {
  it("finds ids in raw MDX", () => {
    expect(findManualTermIds(`<T id="array">a</T> and <T id='heap'>h</T>`)).toEqual(["array", "heap"]);
  });
});
