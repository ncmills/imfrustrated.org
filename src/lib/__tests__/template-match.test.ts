import test from "node:test";
import assert from "node:assert/strict";
import { closestTemplate, type Letter } from "../template-match";

function mk(
  slug: string,
  category: Letter["category"],
  title: string,
  keywords?: string[],
): Letter {
  return {
    slug,
    category,
    title,
    metaDescription: "",
    lede: "",
    body: "Body text.",
    howToUse: [],
    legalContext: [],
    ifThisDoesntWork: "",
    relatedSlugs: [],
    faqs: [],
    keywords,
    publishedAt: "2026-01-01",
  };
}

const library: Letter[] = [
  mk("deposit-demand", "landlord", "Demand return of security deposit", ["deposit", "moved out"]),
  mk("lost-bag", "airline", "Lost baggage claim", ["luggage", "bag"]),
  mk("late-fee", "credit-card", "Dispute a late fee", ["charged", "fee"]),
];

test("matches a deposit complaint to the landlord letter", () => {
  const hit = closestTemplate("My landlord kept my security deposit after I moved out", library);
  assert.equal(hit?.letter.slug, "deposit-demand");
  assert.ok((hit?.score ?? 0) > 0);
});

test("matches a lost luggage story to the airline letter", () => {
  const hit = closestTemplate("The airline lost my luggage on the flight", library);
  assert.equal(hit?.letter.slug, "lost-bag");
});

test("matches a card charge dispute to the credit-card letter", () => {
  const hit = closestTemplate("My credit card company charged me a late fee I never owed", library);
  assert.equal(hit?.letter.slug, "late-fee");
});

test("ties go to the earlier letter in library order", () => {
  const a = mk("first", "hotel", "Room problem", ["noise"]);
  const b = mk("second", "hotel", "Room problem", ["noise"]);
  assert.equal(closestTemplate("noise in my room", [a, b])?.letter.slug, "first");
  assert.equal(closestTemplate("noise in my room", [b, a])?.letter.slug, "second");
});

test("returns null when nothing overlaps or the text is only stopwords", () => {
  assert.equal(closestTemplate("zebra spaceship", library), null);
  assert.equal(closestTemplate("the and of it", library), null);
  assert.equal(closestTemplate("anything", []), null);
});
