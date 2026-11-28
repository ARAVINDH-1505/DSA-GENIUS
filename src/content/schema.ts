/**
 * Zod schemas for every content file in the "content" folder.
 * The validator script and the site both use these, so the rules live in one place.
 */
import { z } from "zod";

/** Ids are lowercase words joined by dashes, for example "kadane" or "01-foundations". */
export const idSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and dashes only.");

export const levelSchema = z.enum(["basic", "intermediate", "advanced"]);
export type Level = z.infer<typeof levelSchema>;

export const topicSchema = z.object({
  id: idSchema,
  title: z.string().min(2),
  short: z.string().min(5),
  level: levelSchema,
});
export type Topic = z.infer<typeof topicSchema>;

export const groupSchema = z.object({
  id: idSchema,
  order: z.number().int().positive(),
  title: z.string().min(2),
  short: z.string().min(5),
  topics: z.array(topicSchema).min(1),
});
export type Group = z.infer<typeof groupSchema>;

export const groupsFileSchema = z.object({ groups: z.array(groupSchema).min(1) });

export const glossaryTermSchema = z.object({
  id: idSchema,
  term: z.string().min(1),
  aliases: z.array(z.string().min(1)),
  short: z.string().min(5),
  seeAlso: z.array(idSchema),
});
export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;

export const glossaryFileSchema = z.object({ terms: z.array(glossaryTermSchema).min(1) });

export const patternSchema = z.object({
  id: idSchema,
  clue: z.string().min(5),
  techniques: z.array(z.string().min(2)).min(1),
  topics: z.array(idSchema).min(1),
  why: z.string().min(5),
});
export type Pattern = z.infer<typeof patternSchema>;

export const patternsFileSchema = z.object({ patterns: z.array(patternSchema).min(1) });

export const phaseSchema = z.object({
  title: z.string().min(2),
  days: z.number().int().positive(),
  groups: z.array(idSchema).min(1),
  /** Extra tasks that take the last days of this phase, such as a mock interview. */
  tail: z.array(z.string().min(2)).optional(),
});

export const planSchema = z.object({
  id: z.enum(["60", "90", "180"]),
  title: z.string(),
  days: z.number().int().positive(),
  who: z.string(),
  suggestion: z.string(),
  phases: z.array(phaseSchema).min(1),
});
export type Plan = z.infer<typeof planSchema>;
export type PlanId = Plan["id"];

export const plansFileSchema = z.object({ plans: z.array(planSchema).length(3) });

export const siteTextSchema = z.object({
  hero: z.object({ title: z.string(), lead: z.string(), note: z.string() }),
  features: z.array(z.object({ title: z.string(), text: z.string() })).min(1),
  method: z.array(z.object({ step: z.string(), text: z.string() })).length(10),
  honesty: z.string(),
});
export type SiteText = z.infer<typeof siteTextSchema>;

/** Front matter at the top of each page in content/pages/*.mdx */
export const pageFrontmatterSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
});
export type PageFrontmatter = z.infer<typeof pageFrontmatterSchema>;
