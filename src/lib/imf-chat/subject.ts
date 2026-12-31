// Job 1 (31 Dec 2026): the letter chat keeps to the letter. Checked in code, before any model sees the text.
// A message is stopped only when it is plainly not about the dispute; when in doubt it goes through, because
// upset people tell real stories and a real answer must never be turned away.

export const OFF_SUBJECT_LINE =
  "This chat only helps you write a letter about a money or service problem, like a deposit, a refund, unpaid pay, a bill or a repair. That message won't go in your letter.";
export const AI_LINE =
  "This is an automated tool that uses AI. It is not a person and not a lawyer. It asks set questions and writes a letter from your answers.";

/** Words of a dispute, or of an answer to one of the chat's questions. Any one of them lets the message through. */
const DISPUTE =
  /[$\d]|\b(?:they|them|their|he|she|him|her|landlord|landlady|tenant|rent\w*|lease|apartment|deposit|deduct\w*|refund\w*|money|pa(?:y|id|ys|ying|ycheck|yment)|wages?|owe[sd]?|owing|bill\w*|charg\w*|fees?|cost|price|invoice|debt|credit|collector|loan|bank|insur\w*|claim\w*|adjuster|compan(?:y|ies)|business|store|shop|seller|contractor|plumb\w*|roof\w*|repairs?|repaired|fix(?:ed)?|broken?|damag\w*|leak\w*|warranty|cancel\w*|subscription|order\w*|deliver\w*|return\w*|replace\w*|airline|flight|bags?|hotel|car|mechanic|dealer\w*|gym|school|hospital|employer|boss|manager|job|work(?:ed)?|fired|hours|overtime|ticket|tow\w*|letter|address|deadline|court|sue|forwarding|receipt|contract|agreement|scam\w*|cheated|stole|neighbou?r\w*|office|vet|doctor|dentist|daycare|photographer|won['’]?t|wouldn['’]?t|refus\w*|ignor\w*|lost|lied|ruined|messed up|wrong)\b/i;
const TASK =
  /\b(?:write|tell|give|sing|make|draft|compose|read|find|show)\s+(?:me|us)\b[^.?!]*\b(?:poem|jokes?|song|lyrics|story|stories|recipe|essay|code|homework|workout|diet|playlist)\b/i;
const IDENTITY =
  /\b(?:are|r)\s+(?:you|u)\b[^.?!]*\b(?:lawyer|attorney|human|person|people|real|bot|robot|ai|machine)\b|\bam i (?:talking|chatting|speaking) (?:to|with)\b|\bwho are you\s*\??$/i;
const QUESTION = /^(?:who|what|when|where|why|how|which|is|are|am|do|does|did|can|could|will|would|should|have|has)\b[^?]*\?/i;
const FEELING =
  /\b(?:i|i['’]m|i am|me)\b[^.?!]*\b(?:feel\w*|lonely|alone|sad|depress\w*|anxious|anxiety|scared|afraid|hopeless|overwhelmed|stressed|heartbroken|crying|cry|someone to talk to)\b|\b(?:nobody|no one)\b[^.?!]*\b(?:likes?|loves?|cares?)\b|\blove (?:me|you)\b|\bi miss\b|\btell me (?:i['’]m|i am|you)\b|\bmy (?:wife|husband|partner|boyfriend|girlfriend|mom|dad|ex)\b[^.?!]*\b(?:fight\w*|argu\w*|left me|divorc\w*)\b/i;
const MAX_WORDS = 25;

/** The fixed line for a message that is plainly off the subject, or null when it may be an answer. */
export function offSubject(text: string): string | null {
  const t = text.trim().replace(/^(?:hi|hey|hello|ok|so|please|well)\b[\s,.!]*/i, "").replace(/^(who|what|where|how|when)['’]s\b/i, "$1 is");
  if (t.split(/\s+/).length > MAX_WORDS) return null; // a long message is a story
  if (IDENTITY.test(t)) return AI_LINE;
  if (TASK.test(t)) return OFF_SUBJECT_LINE;
  if (DISPUTE.test(t)) return null;
  return QUESTION.test(t) || FEELING.test(t) ? OFF_SUBJECT_LINE : null;
}
