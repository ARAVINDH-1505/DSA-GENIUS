import type { PageFrontmatter } from "@/content/schema";
import { BookmarkButton } from "@/components/ui/BookmarkButton";
import { NotesPanel } from "@/components/ui/NotesPanel";

/** The frame for a plain MDX page: title, bookmark button, body text, and notes. */
export function MdxPage({ meta, pageId, children }: { meta: PageFrontmatter; pageId: string; children: React.ReactNode }) {
  const href = `/${pageId.replace(/^page:/, "")}/`;
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{meta.title}</h1>
          <p className="mt-2 text-muted">{meta.description}</p>
        </div>
        <BookmarkButton id={pageId} title={meta.title} href={href} />
      </div>
      <div className="prose-lesson mt-6 text-[1.05rem]">{children}</div>
      <div className="mt-12">
        <NotesPanel pageId={pageId} />
      </div>
    </article>
  );
}
