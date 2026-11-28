import { describe, expect, it } from "vitest";
import { analyse, fleschKincaidGrade, maskTerms, mdxToPlainText, splitSentences } from "@/lib/readability";

const FENCE = "`".repeat(3);

describe("mdxToPlainText", () => {
  it("removes front matter, code, and tags but keeps text", () => {
    const src = [
      "---",
      "title: X",
      "---",
      "# Heading",
      "",
      'Some <T id="array">array</T> text.',
      "",
      `${FENCE}py`,
      "print(1)",
      FENCE,
      "- item one",
      "",
    ].join("\n");
    const plain = mdxToPlainText(src);
    expect(plain).toContain("Heading.");
    expect(plain).toContain("Some array text.");
    expect(plain).toContain("item one.");
    expect(plain).not.toContain("print");
    expect(plain).not.toContain("title");
  });

  it("turns table cells into separate sentences", () => {
    const plain = mdxToPlainText("| A | B |\n|---|---|\n| one | two |\n");
    expect(splitSentences(plain)).toEqual(["A.", "B.", "one.", "two."]);
  });
});

describe("analyse", () => {
  it("passes short, simple sentences", () => {
    const r = analyse("We look at each item. We add it to the total. Then we move on.");
    expect(r.problems).toEqual([]);
  });

  it("flags a very long sentence", () => {
    const long = Array.from({ length: 30 }, () => "word").join(" ") + ".";
    expect(analyse(long).longSentences.length).toBe(1);
  });

  it("flags hard words with a suggestion", () => {
    const r = analyse("We utilize a loop.");
    expect(r.hardWords).toEqual([{ word: "utilize", suggestion: "use" }]);
  });

  it("counts glossary terms as one short word", () => {
    expect(maskTerms("Use time complexity here.", ["time complexity"])).toBe("Use term here.");
  });
});

describe("fleschKincaidGrade", () => {
  it("matches the formula", () => {
    // 100 words, 10 sentences, 130 syllables: 0.39*10 + 11.8*1.3 - 15.59 = 3.65
    expect(fleschKincaidGrade(100, 10, 130)).toBeCloseTo(3.65, 2);
  });
});
