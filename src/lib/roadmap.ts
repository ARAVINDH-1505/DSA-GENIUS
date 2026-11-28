/**
 * Turns a plan (phases with a number of days) into a day-by-day list.
 *
 * Rules:
 * 1. Every 7th day of the plan is a revision day.
 * 2. "tail" tasks of a phase take the last days of that phase.
 * 3. The other days of a phase share the topics of its groups, in order.
 *    If there are more days than topics, some topics get extra practice days.
 *    If there are fewer days than topics, some days hold two or more topics.
 */
import type { Group, Plan } from "@/content/schema";

export type RoadmapDay = {
  day: number; // 1-based day number in the plan
  phase: string;
  kind: "learn" | "practice" | "revision" | "task";
  title: string;
  topicIds: string[];
  groupId?: string;
};

export function isRevisionDay(day: number): boolean {
  return day % 7 === 0;
}

/** Splits `total` items into `parts` groups as evenly as possible. Earlier groups get the extra items. */
export function splitEvenly(total: number, parts: number): number[] {
  if (parts <= 0) return [];
  const base = Math.floor(total / parts);
  const extra = total % parts;
  return Array.from({ length: parts }, (_, i) => base + (i < extra ? 1 : 0));
}

export function buildRoadmap(plan: Plan, groups: Group[]): RoadmapDay[] {
  const byId = new Map(groups.map((g) => [g.id, g]));
  const days: RoadmapDay[] = [];
  let day = 1;

  for (const phase of plan.phases) {
    const phaseDayNumbers = Array.from({ length: phase.days }, (_, i) => day + i);
    day += phase.days;

    // Revision days are fixed first.
    const revisionDays = new Set(phaseDayNumbers.filter(isRevisionDay));
    const freeDays = phaseDayNumbers.filter((d) => !revisionDays.has(d));

    // Tail tasks take the last free days of the phase.
    const tail = phase.tail ?? [];
    const tailCount = Math.min(tail.length, freeDays.length);
    const tailDays = freeDays.slice(freeDays.length - tailCount);
    const studyDays = freeDays.slice(0, freeDays.length - tailCount);

    // Collect topics of this phase, keeping their group.
    const topics = phase.groups.flatMap((gid) => {
      const g = byId.get(gid);
      if (!g) throw new Error(`Roadmap "${plan.id}": unknown group "${gid}".`);
      return g.topics.map((t) => ({ topic: t, groupId: g.id }));
    });

    const planned = new Map<number, RoadmapDay>();

    if (studyDays.length > 0 && topics.length > 0) {
      if (studyDays.length >= topics.length) {
        // Each topic gets one learn day, plus practice days spread evenly.
        const perTopic = splitEvenly(studyDays.length, topics.length);
        let k = 0;
        topics.forEach(({ topic, groupId }, i) => {
          const count = perTopic[i] ?? 1;
          for (let j = 0; j < count; j++) {
            const d = studyDays[k++]!;
            planned.set(d, {
              day: d,
              phase: phase.title,
              kind: j === 0 ? "learn" : "practice",
              title: j === 0 ? `Learn: ${topic.title}` : `Practise: ${topic.title}`,
              topicIds: [topic.id],
              groupId,
            });
          }
        });
      } else {
        // Fewer days than topics: put several topics on one day.
        const perDay = splitEvenly(topics.length, studyDays.length);
        let k = 0;
        studyDays.forEach((d, i) => {
          const slice = topics.slice(k, k + (perDay[i] ?? 1));
          k += perDay[i] ?? 1;
          planned.set(d, {
            day: d,
            phase: phase.title,
            kind: "learn",
            title: `Learn: ${slice.map((s) => s.topic.title).join(" + ")}`,
            topicIds: slice.map((s) => s.topic.id),
            groupId: slice[0]?.groupId,
          });
        });
      }
    }

    tailDays.forEach((d, i) => {
      planned.set(d, { day: d, phase: phase.title, kind: "task", title: tail[i]!, topicIds: [] });
    });

    revisionDays.forEach((d) => {
      planned.set(d, {
        day: d,
        phase: phase.title,
        kind: "revision",
        title: "Revision: review this week's topics and your mistake notebook",
        topicIds: [],
      });
    });

    for (const d of phaseDayNumbers) {
      const item = planned.get(d);
      if (item) days.push(item);
    }
  }

  return days;
}

/** Topic ids that a plan never schedules. Used by the validator to make sure every topic is covered. */
export function missingTopics(plan: Plan, groups: Group[]): string[] {
  const scheduled = new Set(buildRoadmap(plan, groups).flatMap((d) => d.topicIds));
  return groups.flatMap((g) => g.topics.map((t) => t.id)).filter((id) => !scheduled.has(id));
}
