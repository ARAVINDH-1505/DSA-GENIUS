/**
 * Syntax highlighting at build time with Shiki.
 * The browser gets ready-made coloured tokens, so no highlighter code is sent to students.
 * Server only.
 */
import fs from "node:fs";
import { createHighlighter, type BundledLanguage, type Highlighter } from "shiki";
import { LANGUAGES, type Language, type Program } from "@/content/lessonSchema";
import { programFiles } from "@/content/lessons";
import { findMarkers, stripMarkers } from "./algo/markers";
import type { CodeBundle, CodeFile, Tok } from "./highlightTypes";

const SHIKI_LANG: Record<Language, BundledLanguage> = { c: "c", java: "java", python: "python", js: "javascript" };

let highlighter: Promise<Highlighter> | null = null;
function getHighlighter(): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: ["github-light", "github-dark"], langs: Object.values(SHIKI_LANG) });
  return highlighter;
}

export async function highlightCode(code: string, lang: Language): Promise<CodeFile> {
  const points = findMarkers(code);
  const text = stripMarkers(code).replace(/\n+$/, "");
  const hl = await getHighlighter();
  const result = hl.codeToTokens(text, { lang: SHIKI_LANG[lang], themes: { light: "github-light", dark: "github-dark" } });
  const lines: Tok[][] = result.tokens.map((line) =>
    line.map((tok) => {
      const style = (tok.htmlStyle ?? {}) as Record<string, string>;
      return { t: tok.content, l: style.color ?? "", d: style["--shiki-dark"] ?? "" };
    }),
  );
  return { lines, points, text };
}

export async function highlightProgram(baseDir: string, program: Program): Promise<CodeBundle> {
  const files = programFiles(baseDir, program);
  const entries = await Promise.all(
    LANGUAGES.map(async (lang) => [lang, await highlightCode(fs.readFileSync(files[lang], "utf8"), lang)] as const),
  );
  return Object.fromEntries(entries) as CodeBundle;
}
