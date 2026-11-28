"use client";
/** Code for one or more programs, with language tabs. Used in section 6 of a lesson and for solutions. */
import { useState } from "react";
import type { Language } from "@/content/lessonSchema";
import type { CodeBundle } from "@/lib/highlightTypes";
import { CodePanel } from "@/visualiser/panels/CodePanel";
import { useSaved } from "@/storage/useSaved";

export function CodeTabs({ programs }: { programs: { id: string; title: string; code: CodeBundle }[] }) {
  const pref = useSaved().settings.codeLanguage;
  const [language, setLanguage] = useState<Language | null>(null);
  const lang = language ?? pref;
  return (
    <div className="space-y-4">
      {programs.map((p) => (
        <div key={p.id}>
          {programs.length > 1 && <h3 className="mb-2 font-semibold">{p.title}</h3>}
          <CodePanel code={p.code} language={lang} onLanguageChange={setLanguage} maxHeight={520} title={`${p.title} code`} />
        </div>
      ))}
    </div>
  );
}
