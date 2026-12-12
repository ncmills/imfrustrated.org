import type { LetterTemplate } from "../data/letters/types";

export type Letter = LetterTemplate;

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "did", "do", "for",
  "from", "had", "has", "have", "he", "her", "his", "i", "if", "in", "into", "is", "it",
  "its", "just", "me", "my", "no", "not", "of", "on", "or", "our", "she", "so", "that",
  "the", "their", "them", "then", "there", "they", "this", "to", "up", "was", "we",
  "were", "what", "when", "which", "who", "will", "with", "you", "your",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

/**
 * Scores each letter by token overlap with the visitor text. Each distinct
 * visitor token counts once: 2 if it appears in the title or keywords, 1 if it
 * appears only in the category. Ties go to the earlier letter in `letters`.
 * Returns null when nothing overlaps.
 */
export function closestTemplate(
  text: string,
  letters: Letter[],
): { letter: Letter; score: number } | null {
  const visitorTokens = Array.from(new Set(tokenize(text)));
  if (visitorTokens.length === 0) return null;

  let best: { letter: Letter; score: number } | null = null;

  for (const letter of letters) {
    const titleTokens = new Set(tokenize(letter.title));
    const keywordTokens = new Set((letter.keywords ?? []).flatMap((k) => tokenize(k)));
    const categoryTokens = new Set(tokenize(letter.category));

    let score = 0;
    for (const token of visitorTokens) {
      if (titleTokens.has(token) || keywordTokens.has(token)) score += 2;
      else if (categoryTokens.has(token)) score += 1;
    }

    if (score > 0 && (best === null || score > best.score)) {
      best = { letter, score };
    }
  }

  return best;
}
