"use client";
/**
 * A technical word with a small pop-up that explains it.
 * It opens on mouse hover, on keyboard focus, and on tap. Escape closes it.
 * The pop-up stays open while the mouse is over it, so the student can read it.
 */
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

type Props = {
  term: string;
  short: string;
  glossaryId: string;
  children: React.ReactNode;
};

export function TermTip({ term, short, glossaryId, children }: Props) {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const wrapper = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  // Keep the pop-up inside the screen: if it would go past the right edge, move it left.
  useLayoutEffect(() => {
    if (!open || !tip.current) {
      setShift(0);
      return;
    }
    const rect = tip.current.getBoundingClientRect();
    const overflow = rect.right - shift - (window.innerWidth - 8);
    setShift(overflow > 0 ? -Math.min(overflow, Math.max(0, rect.left - shift - 8)) : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- measure only when it opens
  }, [open]);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  // A short delay lets the mouse move from the word to the pop-up without closing it.
  const hideSoon = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  return (
    <span ref={wrapper} className="relative inline" onMouseEnter={show} onMouseLeave={hideSoon}>
      <button
        type="button"
        className="cursor-help border-b-2 border-dotted border-accent font-[inherit] text-[inherit] leading-[inherit]"
        aria-describedby={tipId}
        aria-expanded={open}
        onFocus={show}
        onBlur={hideSoon}
        // A click or tap always opens. (Hover already opened it on desktop, and a phone tap also fires
        // a hover event, so toggling here would close it at once.) Escape or a tap outside closes it.
        onClick={show}
      >
        {children}
      </button>
      <span
        ref={tip}
        id={tipId}
        role="tooltip"
        style={shift ? { transform: `translateX(${shift}px)` } : undefined}
        className={`absolute left-0 top-full z-50 mt-2 w-72 max-w-[80vw] rounded-xl border border-line bg-card p-3 text-left text-sm font-normal leading-snug text-ink shadow-xl ${
          open ? "block" : "hidden"
        }`}
      >
        <span className="block font-semibold">{term}</span>
        <span className="mt-1 block text-muted">{short}</span>
        <Link
          href={`/glossary/#${glossaryId}`}
          className="mt-2 inline-block text-xs font-medium text-accent underline underline-offset-2"
          onFocus={show}
          onBlur={hideSoon}
        >
          Open in glossary
        </Link>
      </span>
    </span>
  );
}
