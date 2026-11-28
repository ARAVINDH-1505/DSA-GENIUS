/** A highlighted box for tips and warnings inside MDX. The label is always written as text. */
const STYLES = {
  tip: { label: "Tip", border: "border-s-done" },
  note: { label: "Note", border: "border-s-compare" },
  warning: { label: "Be careful", border: "border-s-changed" },
} as const;

export function Callout({ kind = "note", children }: { kind?: keyof typeof STYLES; children: React.ReactNode }) {
  const style = STYLES[kind] ?? STYLES.note;
  return (
    <aside className={`my-5 rounded-xl border border-line border-l-4 ${style.border} bg-card p-4`}>
      <p className="m-0 text-sm font-bold uppercase tracking-wide text-muted">{style.label}</p>
      <div className="mt-1 [&>p]:my-1">{children}</div>
    </aside>
  );
}
