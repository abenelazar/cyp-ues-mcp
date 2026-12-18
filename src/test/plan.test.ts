import assert from "node:assert/strict";
import test from "node:test";
import { friendText, holidayNote, subscribeLinks } from "../friendText.js";
import { MINYANIM } from "../content.js";
import { nextMinyan } from "../minyan.js";
import { eastSideWalk, mapsLinks } from "../places.js";

test("east side walk is a block estimate, not directions", () => {
  const walk = eastSideWalk(86, 67);
  assert.equal(walk.blocks, 19);
  assert.equal(walk.minutes, 23);
  assert.match(walk.note, /not directions/i);
});

test("maps links encode the address and do not call a geocoder", () => {
  const links = mapsLinks("163 East 67th Street, New York, NY");
  assert.match(links.google, /163%20East%2067th/);
  assert.match(links.apple, /163%20East%2067th/);
});

test("next minyan skips Friday times after candle lighting", () => {
  const fridayAfternoon = new Date("2026-12-18T20:00:00Z");
  const result = nextMinyan({
    now: fridayAfternoon,
    weekdayShacharit: MINYANIM.weekdayShacharit,
    weekdayMinchaMaariv: MINYANIM.weekdayMinchaMaariv,
    shabbatShacharit: MINYANIM.shabbatShacharit,
    candleAt: "2026-12-18T16:12:00-05:00",
  });
  assert.equal(result.upcoming.some((row) => /6:30|6:45|7:00/.test(row.time) && row.when === "today"), false);
  assert.match(result.note, /candle/i);
});

test("next minyan on a weekday morning picks a later listed time", () => {
  const thursdayMorning = new Date("2026-12-17T12:10:00Z");
  const result = nextMinyan({
    now: thursdayMorning,
    weekdayShacharit: MINYANIM.weekdayShacharit,
    weekdayMinchaMaariv: MINYANIM.weekdayMinchaMaariv,
    shabbatShacharit: MINYANIM.shabbatShacharit,
  });
  assert.equal(result.upcoming[0]?.when, "today");
  assert.match(result.upcoming[0]?.time ?? "", /7:15/);
});

test("friend text is a draft and does not include private contacts", () => {
  const draft = friendText({
    parsha: "Parashat Vayigash",
    candles: "Friday 4:12pm",
    havdalah: "Saturday 5:16pm",
    fridayPlace: "163 E 67th Street",
    event: null,
    duringShabbat: false,
  });
  assert.equal(draft.sent, false);
  assert.match(draft.text, /21–38/);
  assert.equal(/mariel|@gmail|shidduch/i.test(draft.text), false);
  assert.match(draft.note, /does not text/i);
});

test("subscribe link and fast-day note stay non-operational", () => {
  const links = subscribeLinks("https://www.chabadyp.org");
  assert.match(links.webcal, /^webcal:\/\/www\.chabadyp\.org/);
  assert.match(links.note, /does not RSVP/i);
  assert.match(holidayNote("Asara B’Tevet"), /ask a rabbi/i);
});
