// IF-02: the lines a returned /letter-chat visitor sees under "Welcome back" for the answers already
// picked. Labels come from the same copy the chat shows, so the state name and topic match the buttons.
import { CATEGORIES, STATE_OPTIONS } from "../app/letter-chat/copy";

export function resumeLines(picked: { state?: string | null; category?: string | null }): string[] {
  const lines: string[] = [];
  const state = STATE_OPTIONS.find((s) => s.value === picked.state);
  if (state) lines.push(`State: ${state.label}`);
  const topic = CATEGORIES.find((c) => c.value === picked.category);
  if (topic) lines.push(`Topic: ${topic.label}`);
  return lines;
}
