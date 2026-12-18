import assert from "node:assert/strict";
import test from "node:test";
import { candleSubscribeUrl, giveFit, matchesWhen, priceHint, weekdayFromKey, weekendBounds, whichGroup } from "../fit.js";

test("club tiers match published amounts and unknown amounts do not", () => {
  assert.equal(giveFit({ amount: 54, cadence: "monthly" }).match, "Sustainers Club (Club54)");
  assert.equal(giveFit({ amount: 75, cadence: "monthly" }).match, null);
  assert.match(giveFit({ intent: "kiddush" }).url, /id=7/);
});

test("group picker does not match people", () => {
  const shidduch = whichGroup("can you set me up");
  assert.match(shidduch.note, /does not match/);
  assert.match(shidduch.url, /\/connect$/);
  assert.match(whichGroup("events this week").url, /chat\.whatsapp\.com/);
});

test("Sunday key and price hints stay literal", () => {
  assert.equal(weekdayFromKey("20270103T113000"), "Sun");
  assert.equal(matchesWhen("Sun", "weekend"), true);
  assert.equal(matchesWhen("Tue", "weekend"), false);
  assert.deepEqual(weekendBounds("2026-12-17", "Thu"), { startKey: "20261218000000", endKey: "20261220235959" });
  assert.equal(priceHint("Standard $36.00"), "paid");
  assert.equal(priceHint("Fully Subsidized $0.00 and Standard $36.00"), "paid");
  assert.match(candleSubscribeUrl().note, /not the CYP event calendar/i);
});
