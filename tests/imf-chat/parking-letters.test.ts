// IFDO unit 4 (ANSWERS-1217-A): parking letters from the verified library, behind IMF_PARKING_CHAT=1.
import { test } from "node:test";
import assert from "node:assert/strict";
import { getAllParkingCities } from "../../src/data/parking";
import { pickParkingCity, pickParkingDefense, parkingLetter, fillDefenseBody, citationFromStory } from "../../src/lib/imf-chat/parking";
import { letterProblems } from "../../src/lib/imf-chat/compose";

test("a city is found by name or alias", () => {
  assert.equal(pickParkingCity("I got a ticket in Chicago last week")?.slug, "chicago");
  assert.equal(pickParkingCity("a ticket in New York City")?.slug, "nyc");
  assert.equal(pickParkingCity("no city named here"), null);
});

test("the defense comes from the visitor's words, and only from defenses the city publishes", () => {
  const nyc = pickParkingCity("ticket in new york")!;
  assert.equal(nyc.slug, "nyc");
  assert.equal(pickParkingDefense("the meter was broken when I parked", nyc)?.slug, "broken-meter");
  assert.equal(pickParkingDefense("I paid with my phone", nyc)?.slug, "valid-payment");
});

test("the citation number from the story is used, every other placeholder becomes a blank", () => {
  assert.equal(citationFromStory("my summons number is 1234567 and it came in the mail"), "1234567");
  assert.equal(citationFromStory("I got a ticket"), null);
  const out = fillDefenseBody("Summons No. [SUMMONS NUMBER] on [DATE] at [LOCATION] for [YOUR NAME].", "1234567");
  assert.equal(out, "Summons No. 1234567 on ________ at ________ for ________.");
});

test("every city's every defense fills into a letter that passes the letter checks", () => {
  let n = 0;
  for (const city of getAllParkingCities()) {
    for (const d of city.defenses) {
      const filled = fillDefenseBody(d.body, "1234567");
      assert.deepEqual(letterProblems(filled), [], `${city.slug}/${d.slug}`);
      n++;
    }
  }
  assert.ok(n >= 100, `expected the full library, got ${n}`);
});

test("parkingLetter returns a letter for a known city and defense, and null for an unknown one", () => {
  const got = parkingLetter("The meter was broken in Chicago. Ticket 1234567A.", "December 17, 2026");
  assert.ok(got, "chicago broken meter");
  assert.deepEqual(letterProblems(got!.letter), []);
  assert.equal(parkingLetter("I got a ticket in Atlantis", "December 17, 2026"), null);
});
