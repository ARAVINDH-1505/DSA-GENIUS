import type { Level } from "@/content/schema";

/** A small label for a topic level. The level is written as text; the dots are only extra help. */
const DOTS: Record<Level, string> = { basic: "●○○", intermediate: "●●○", advanced: "●●●" };

export function LevelBadge({ level, prefix }: { level: Level; prefix?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-xs text-muted">
      <span aria-hidden>{DOTS[level]}</span>
      {prefix ? `${prefix} ` : ""}
      {level}
    </span>
  );
}
