import assert from "node:assert/strict";
import test from "node:test";
import { CLASSES, MINYANIM } from "../content.js";
import { classesOnDay, nearestByStreet, parshaCard, shabbatPhase, streetFromAddress, weekendChecklist } from "../today.js";

test("standing classes match the weekday word", () => {
  assert.equal(classesOnDay("Sun", CLASSES).today[0]?.name, "Torah Academy");
  assert.equal(classesOnDay("Thu", CLASSES).today.some((item) => item.name === "Lunch and Learn"), true);
  assert.equal(classesOnDay("Tue", CLASSES).today.length, 0);
  assert.ok(classesOnDay("Tue", CLASSES).daily.length >= 2);
});

test("nearest shul is by listed street, not a recommendation", () => {
  assert.equal(streetFromAddress("325 East 75th Street"), 75);
  const near = nearestByStreet(84, MINYANIM.weekdayShacharit, 2);
  assert.equal(near[0]?.name, "Kehilath Jeshurun");
  assert.equal(near[0]?.blocks, 1);
});

test("parsha card keeps citations and drops nothing that looks like a full text", () => {
  const card = parshaCard({
    title: "Parashat Vayigash",
    memo: "Judah approaches Joseph.",
    leyning: { "1": "Genesis 44:18-44:30", torah: "Genesis 44:18-47:27", haftarah: "Ezekiel 37:15-28", triennial: { "1": "skip" } },
    link: "https://hebcal.com/s/example",
  });
  assert.equal(card?.aliyot.length, 1);
  assert.equal(card?.torah, "Genesis 44:18-47:27");
  assert.match(card?.note ?? "", /not a shiur/i);
});

test("checklist does not tell you to RSVP during Shabbat", () => {
  const during = weekendChecklist(true).find((item) => /RSVP/i.test(item.do));
  assert.match(during?.do ?? "", /Do not RSVP/);
  assert.equal(shabbatPhase(false, 120), "before");
  assert.equal(shabbatPhase(false, 80 * 60), "weekday");
});
