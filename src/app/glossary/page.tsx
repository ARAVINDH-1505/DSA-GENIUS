import type { Metadata } from "next";
import { glossary } from "@/lib/content";
import { GlossaryList } from "@/components/glossary/GlossaryList";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Every technical word on this site, with a one-line meaning in simple English.",
};

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Glossary</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Every technical word on this site is listed here, with a one-line meaning. In lessons, these words have a dotted line.
        Hover, tap, or tab to them to see the meaning.
      </p>
      <GlossaryList terms={glossary} />
    </div>
  );
}
