/**
 * <T id="array">array</T> in MDX.
 * This server component looks up the word in the glossary and passes only that one
 * definition to the browser, so the whole glossary is not sent with every page.
 */
import { getTerm } from "@/lib/content";
import { TermTip } from "./TermTip";

export function T({ id, children }: { id: string; children?: React.ReactNode }) {
  const term = getTerm(id);
  if (!term) {
    // The validator stops the build before this can happen. This is a safe fallback.
    return <>{children}</>;
  }
  return (
    <TermTip term={term.term} short={term.short} glossaryId={term.id}>
      {children ?? term.term}
    </TermTip>
  );
}
