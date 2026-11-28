/**
 * Reading-level helpers for lesson text.
 *
 * We use the Flesch-Kincaid grade level:
 *   grade = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59
 * It is a rough guide only. It counts sentence length and syllables. It cannot tell if an idea is clear.
 *
 * Glossary terms are counted as one short word, because a technical word that we explain
 * should not push the score up.
 */
import { syllable } from "syllable";

export const LIMITS = {
  /** Average words per sentence, across a whole document. */
  maxAverageSentenceWords: 15,
  /** Words in any single sentence. */
  maxSentenceWords: 25,
  /** Flesch-Kincaid grade, checked only for documents with enough words to be meaningful. */
  maxGrade: 8,
  minWordsForGrade: 100,
} as const;

/** Words and phrases that are hard for new English readers, with a simpler choice. */
export const HARD_WORDS: Record<string, string> = {
  utilize: "use",
  utilise: "use",
  commence: "start",
  terminate: "end or stop",
  subsequently: "then, or later",
  approximately: "about",
  facilitate: "help",
  leverage: "use",
  numerous: "many",
  sufficient: "enough",
  obtain: "get",
  demonstrate: "show",
  endeavour: "try",
  endeavor: "try",
  ascertain: "find out",
  henceforth: "from now on",
  thereby: "so, or in this way",
  whereas: "but, or while",
  albeit: "though",
  nevertheless: "but, or still",
  notwithstanding: "despite",
  aforementioned: "this, or that",
  trivially: "easily",
  "piece of cake": "easy",
  "in a nutshell": "in short",
  "under the hood": "inside",
  "rule of thumb": "simple rule",
  "on the fly": "while it runs",
  "out of the box": "by default",
  "ballpark": "rough",
  "silver bullet": "perfect answer",
  "bread and butter": "basic, common",
};

/**
 * Turns MDX or Markdown into plain sentences.
 * Removes front matter, code blocks, inline code, HTML/JSX tags, and Markdown symbols.
 * Each heading, list item, and table cell becomes its own sentence.
 */
export function mdxToPlainText(source: string): string {
  let text = source;
  text = text.replace(/^---[\s\S]*?\n---\s*\n/, ""); // front matter
  text = text.replace(/```[\s\S]*?```/g, " "); // fenced code
  text = text.replace(/`[^`]*`/g, " "); // inline code
  text = text.replace(/^\s*(import|export)\s.*$/gm, ""); // MDX imports
  text = text.replace(/<[^>]+>/g, ""); // tags (keep inner text)
  text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " "); // images
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"); // links -> text
  text = text.replace(/^\s*\|?\s*:?-{2,}.*$/gm, ""); // table separator rows

  const lines = text
    .split(/\r?\n/)
    .flatMap((line) => (line.includes("|") ? line.split("|") : [line]))
    .map((line) =>
      line
        .replace(/^\s*#{1,6}\s+/, "") // heading marks
        .replace(/^\s*>\s?/, "") // quote marks
        .replace(/^\s*([-*+]|\d+\.)\s+/, "") // list marks
        .replace(/[*_~]+/g, "") // emphasis
        .replace(/\s+/g, " ") // extra spaces
        .trim(),
    )
    .filter((line) => line.length > 0)
    .map((line) => (/[.!?:]$/.test(line) ? line : `${line}.`));

  return lines.join(" ");
}

/** Splits text into sentences. Keeps it simple: split after . ! ? or : followed by a space. */
export function splitSentences(text: string): string[] {
  return text
    .replace(/\b(e\.g|i\.e|etc|vs)\./gi, "$1") // common short forms
    .replace(/(\d)\.(\d)/g, "$1,$2") // decimals
    .split(/(?<=[.!?:])\s+/)
    .map((s) => s.trim())
    .filter((s) => /[a-zA-Z]/.test(s));
}

export function splitWords(sentence: string): string[] {
  return sentence.match(/[A-Za-z][A-Za-z'’-]*|\d+/g) ?? [];
}

/** Replaces each glossary term with one short placeholder word, so it counts as one easy word. */
export function maskTerms(text: string, termForms: string[]): string {
  const forms = [...new Set(termForms)].filter((f) => f.length > 0).sort((a, b) => b.length - a.length);
  if (forms.length === 0) return text;
  const escaped = forms.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(?<![A-Za-z])(${escaped.join("|")})(?![A-Za-z])`, "gi");
  return text.replace(re, "term");
}

export type SentenceInfo = { text: string; words: number };

export type ReadabilityReport = {
  words: number;
  sentences: number;
  syllables: number;
  averageSentenceWords: number;
  grade: number;
  longSentences: SentenceInfo[];
  hardWords: { word: string; suggestion: string }[];
  problems: string[];
};

export function fleschKincaidGrade(words: number, sentences: number, syllables: number): number {
  if (words === 0 || sentences === 0) return 0;
  return 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
}

export function findHardWords(text: string): { word: string; suggestion: string }[] {
  const lower = text.toLowerCase();
  const found: { word: string; suggestion: string }[] = [];
  for (const [word, suggestion] of Object.entries(HARD_WORDS)) {
    const re = new RegExp(`(?<![a-z])${word.replace(/ /g, "\\s+")}(?![a-z])`, "i");
    if (re.test(lower)) found.push({ word, suggestion });
  }
  return found;
}

/** Checks one piece of plain text against the limits. */
export function analyse(plainText: string, termForms: string[] = []): ReadabilityReport {
  const masked = maskTerms(plainText, termForms);
  const sentences = splitSentences(masked);
  let words = 0;
  let syllables = 0;
  const longSentences: SentenceInfo[] = [];

  const originalSentences = splitSentences(plainText);
  sentences.forEach((s, i) => {
    const w = splitWords(s);
    words += w.length;
    syllables += w.reduce((sum, word) => sum + (/^\d+$/.test(word) ? 1 : Math.max(1, syllable(word))), 0);
    if (w.length > LIMITS.maxSentenceWords) {
      longSentences.push({ text: originalSentences[i] ?? s, words: w.length });
    }
  });

  const averageSentenceWords = sentences.length ? words / sentences.length : 0;
  const grade = fleschKincaidGrade(words, sentences.length, syllables);
  const hardWords = findHardWords(plainText);

  const problems: string[] = [];
  if (averageSentenceWords > LIMITS.maxAverageSentenceWords) {
    problems.push(
      `Average sentence is ${averageSentenceWords.toFixed(1)} words (limit ${LIMITS.maxAverageSentenceWords}).`,
    );
  }
  for (const s of longSentences) {
    problems.push(`Sentence has ${s.words} words (limit ${LIMITS.maxSentenceWords}): "${s.text}"`);
  }
  if (words >= LIMITS.minWordsForGrade && grade > LIMITS.maxGrade) {
    problems.push(`Grade level is ${grade.toFixed(1)} (limit ${LIMITS.maxGrade}).`);
  }
  for (const h of hardWords) {
    problems.push(`Hard word "${h.word}". Try "${h.suggestion}".`);
  }

  return {
    words,
    sentences: sentences.length,
    syllables,
    averageSentenceWords,
    grade,
    longSentences,
    hardWords,
    problems,
  };
}
