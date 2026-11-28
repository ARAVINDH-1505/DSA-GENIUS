import Link from "next/link";
import type { Group } from "@/content/schema";

/** The left-side list of groups on Learn pages. On small screens it becomes a list above the content. */
export function LearnSidebar({ groups, currentId }: { groups: Group[]; currentId?: string }) {
  return (
    <nav aria-label="Groups" className="lg:sticky lg:top-20">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Groups</p>
      <ol className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {groups.map((g) => (
          <li key={g.id} className="shrink-0">
            <Link
              href={`/learn/${g.id}/`}
              aria-current={g.id === currentId ? "page" : undefined}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-card-2 hover:text-ink aria-[current=page]:bg-card-2 aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              <span className="w-5 text-right tabular-nums">{g.order}</span>
              <span className="whitespace-nowrap lg:whitespace-normal">{g.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
