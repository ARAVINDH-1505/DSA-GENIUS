/**
 * Typed access to the JSON content files.
 * Each file is checked with its Zod schema when it is first loaded.
 * If a file is wrong, the build stops with a clear error.
 */
import groupsJson from "@content/groups.json";
import glossaryJson from "@content/glossary.json";
import patternsJson from "@content/patterns.json";
import plansJson from "@content/roadmap/plans.json";
import siteJson from "@content/site.json";
import {
  glossaryFileSchema,
  groupsFileSchema,
  patternsFileSchema,
  plansFileSchema,
  siteTextSchema,
  type GlossaryTerm,
  type Group,
  type Pattern,
  type Plan,
  type SiteText,
  type Topic,
} from "@/content/schema";

export const groups: Group[] = groupsFileSchema.parse(groupsJson).groups.slice().sort((a, b) => a.order - b.order);
export const glossary: GlossaryTerm[] = glossaryFileSchema.parse(glossaryJson).terms;
export const patterns: Pattern[] = patternsFileSchema.parse(patternsJson).patterns;
export const plans: Plan[] = plansFileSchema.parse(plansJson).plans;
export const siteText: SiteText = siteTextSchema.parse(siteJson);

export function getGroup(id: string): Group | undefined {
  return groups.find((g) => g.id === id);
}

/** A topic together with the group it belongs to. */
export type TopicWithGroup = Topic & { groupId: string; groupTitle: string };

export const allTopics: TopicWithGroup[] = groups.flatMap((g) =>
  g.topics.map((t) => ({ ...t, groupId: g.id, groupTitle: g.title })),
);

export function getTopic(id: string): TopicWithGroup | undefined {
  return allTopics.find((t) => t.id === id);
}

export function getTerm(id: string): GlossaryTerm | undefined {
  return glossary.find((t) => t.id === id);
}

/** Short group number for display, for example "01-foundations" -> "1". */
export function groupNumber(group: Group): string {
  return String(group.order);
}

/** Link to a topic. Lessons are added from Stage 3, so for now this points to the topic on its group page. */
export function topicHref(topic: TopicWithGroup): string {
  return `/learn/${topic.groupId}/#${topic.id}`;
}
