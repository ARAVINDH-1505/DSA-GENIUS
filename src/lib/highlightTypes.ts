/**
 * Shapes of syntax-highlighted code that the server prepares and the browser shows.
 * Kept in a separate file so browser code can import the types without the highlighter.
 */
import type { Language } from "@/content/lessonSchema";

/** One coloured piece of a line: text, light-theme colour, dark-theme colour. */
export type Tok = { t: string; l: string; d: string };

export type CodeFile = {
  lines: Tok[][];
  /** Code point name -> 1-based line number. */
  points: Record<string, number>;
  /** The code as plain text, without markers (for copying). */
  text: string;
};

export type CodeBundle = Record<Language, CodeFile>;
