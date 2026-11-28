"use client";
/** A button that cycles the theme: system -> light -> dark -> system. */
import { Monitor, Moon, Sun } from "lucide-react";
import { update, useHydrated, useSaved } from "@/storage/useSaved";
import { updateSettings } from "@/storage/store";

const ORDER = ["system", "light", "dark"] as const;
const LABEL = { system: "Theme: same as device", light: "Theme: light", dark: "Theme: dark" } as const;

export function ThemeToggle() {
  const hydrated = useHydrated();
  const theme = useSaved().settings.theme;
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]!;
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => update((d) => updateSettings(d, { theme: next }))}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-ink hover:bg-card-2"
      aria-label={`${LABEL[theme]}. Press to change.`}
      title={LABEL[theme]}
    >
      {/* Before hydration we do not know the saved theme, so show a neutral icon. */}
      {hydrated ? <Icon size={18} aria-hidden /> : <Monitor size={18} aria-hidden />}
    </button>
  );
}
