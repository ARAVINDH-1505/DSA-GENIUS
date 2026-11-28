import { describe, expect, it } from "vitest";
import { glossary, groups, plans } from "@/lib/content";
import { buildRoadmap, missingTopics, splitEvenly } from "@/lib/roadmap";
import { BACKGROUNDS, VISUAL_STATES, contrastRatio } from "@/lib/visualLanguage";

describe("roadmap", () => {
  it("splits evenly", () => {
    expect(splitEvenly(10, 3)).toEqual([4, 3, 3]);
    expect(splitEvenly(2, 4)).toEqual([1, 1, 0, 0]);
  });

  for (const plan of plans) {
    it(`plan ${plan.id} has exactly one entry per day and covers every topic`, () => {
      const days = buildRoadmap(plan, groups);
      expect(days.map((d) => d.day)).toEqual(Array.from({ length: plan.days }, (_, i) => i + 1));
      expect(missingTopics(plan, groups)).toEqual([]);
      expect(days.filter((d) => d.day % 7 === 0).every((d) => d.kind === "revision")).toBe(true);
      expect(days.at(-1)?.title).toBe("Capstone test");
    });
  }
});

describe("visual language contrast", () => {
  for (const [name, style] of Object.entries(VISUAL_STATES)) {
    it(`${name} reaches 3:1 on both themes`, () => {
      for (const bg of BACKGROUNDS.light) expect(contrastRatio(style.light, bg)).toBeGreaterThanOrEqual(3);
      for (const bg of BACKGROUNDS.dark) expect(contrastRatio(style.dark, bg)).toBeGreaterThanOrEqual(3);
    });
  }
});

describe("glossary", () => {
  it("has unique ids", () => {
    const ids = glossary.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
