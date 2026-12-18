import assert from "node:assert/strict";
import test from "node:test";
import { LIMITS, missingPhrases } from "../check.js";

test("limits refuse RSVP, payment, matching, and halacha", () => {
  const text = LIMITS.willNot.join(" ");
  assert.match(text, /RSVP/);
  assert.match(text, /card/);
  assert.match(text, /shidduch/);
  assert.match(text, /halacha/i);
  assert.match(LIMITS.instead.connect, /chabadyp\.org\/connect/);
});

test("freshness check reports a missing standing phrase", () => {
  assert.deepEqual(missingPhrases("Lunch and Learn on Thursdays", ["Lunch and Learn", "Men's Shiur"]), ["Men's Shiur"]);
});
