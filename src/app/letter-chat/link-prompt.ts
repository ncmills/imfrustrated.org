import { createElement } from "react";
import { underNewTerms } from "../../lib/imf-chat/terms";

// The one line above the private-link box. `at` is the instant to judge (LetterChat passes its
// `now` clock); before the new-terms date it shows `before`, from that date on it shows `after`.
// createElement, not JSX, so the terms test can load this file under plain tsc.
export function LinkPrompt({ at, before, after }: { at: number; before: string; after: string }) {
  return createElement("p", { className: "text-ink" }, underNewTerms(at) ? after : before);
}
