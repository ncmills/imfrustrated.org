// IFDO unit 4 (ANSWERS-1217-A: parking in the chat, GO, flag on after tests and one live test per city type).
// Serves the existing VERIFIED library text (src/data/parking) as a letter. Every [PLACEHOLDER] in the
// library body becomes a blank line, except the ticket number and date the visitor typed in the story.
// Behind IMF_PARKING_CHAT=1 (off by default).
import { getAllParkingCities, type ParkingCity, type ParkingDefense } from "../../data/parking";

const ALIASES: Record<string, string[]> = {
  nyc: ["nyc", "new york city", "new york"],
  "washington-dc": ["washington dc", "washington d.c.", "dc"],
  "san-francisco": ["san francisco", "sf"],
  "los-angeles": ["los angeles", "la"],
};

// Visitor words -> library defense slug. Only slugs that the city actually publishes are used.
const DEFENSE_WORDS: Array<[string, RegExp]> = [
  ["broken-meter", /\b(meter (?:was |is )?broken|broken meter|meter (?:didn'?t|did not) work|machine (?:was )?broken)\b/i],
  ["obscured-signage", /\b(sign\w*|no sign|obscured|couldn'?t see|could not see)\b/i],
  ["valid-payment", /\b(paid|payment|receipt|i had a permit|pay by phone)\b/i],
  ["grace-period", /\bgrace period\b/i],
  ["not-my-vehicle", /\b(not my (?:car|vehicle)|wrong (?:car|vehicle)|not mine)\b/i],
  ["wrong-ticket-details", /\b(wrong (?:date|time|plate|location)|details (?:are|were) wrong|typo)\b/i],
];

export function pickParkingCity(story: string): ParkingCity | null {
  const t = String(story ?? "").toLowerCase();
  let best: { city: ParkingCity; len: number } | null = null;
  for (const city of getAllParkingCities()) {
    const names = [city.city.toLowerCase(), city.slug.replace(/-/g, " "), ...(ALIASES[city.slug] ?? [])];
    for (const n of names) {
      const re = new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
      if (re.test(t) && (!best || n.length > best.len)) best = { city, len: n.length };
    }
  }
  return best?.city ?? null;
}

export function pickParkingDefense(story: string, city: ParkingCity): ParkingDefense | null {
  for (const [slug, re] of DEFENSE_WORDS) {
    if (!re.test(story)) continue;
    const d = city.defenses.find((x) => x.slug === slug);
    if (d) return d;
  }
  return null;
}

/** Visitor's own ticket number, if the story has one: "ticket 1234567A", "summons no. 1234567". */
export function citationFromStory(story: string): string | null {
  const m = String(story ?? "").match(/\b(?:summons|citation|ticket|notice)(?:\s*(?:no\.?|number|#))?(?:\s+(?:is|of))?\s*[:#]?\s*([A-Z0-9-]{5,})\b/i);
  return m && /\d/.test(m[1]) ? m[1] : null;
}

const BLANK = "________";

/** Fill the library body: the visitor's citation number where it goes, blanks for every other placeholder. */
export function fillDefenseBody(body: string, citation: string | null): string {
  return body.replace(/\[([^\]]*)\]/g, (_m, key: string) => {
    if (citation && /^(SUMMONS|CITATION|TICKET)[ /A-Z]*(NUMBER|NO\.?)$/.test(key.trim())) return citation;
    return BLANK;
  });
}

/** The parking letter, or null when the story names no city or no defense the city publishes. */
export function parkingLetter(story: string, today: string): { letter: string; city: ParkingCity; defense: ParkingDefense } | null {
  const city = pickParkingCity(story);
  if (!city) return null;
  const defense = pickParkingDefense(story, city);
  if (!defense) return null;
  const letter = [today, `Re: ${defense.title}`, fillDefenseBody(defense.body, citationFromStory(story))].join("\n\n");
  return { letter, city, defense };
}

