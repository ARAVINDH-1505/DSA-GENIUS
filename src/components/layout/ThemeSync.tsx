"use client";
/**
 * Keeps the <html> classes in step with the saved settings.
 * - "dark" class for the dark theme
 * - "motion-reduced" / "motion-full" classes for the motion setting
 * It also follows the device theme when the setting is "system".
 */
import { useEffect } from "react";
import { useSaved } from "@/storage/useSaved";

export function ThemeSync() {
  const { theme, motion } = useSaved().settings;

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle("motion-reduced", motion === "reduced");
    c.toggle("motion-full", motion === "full");
  }, [motion]);

  return null;
}
