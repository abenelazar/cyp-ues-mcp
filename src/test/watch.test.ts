import assert from "node:assert/strict";
import test from "node:test";
import { compareToShema, flagEvent, pairWindows } from "../watch.js";

const items = [
  { title: "Candle lighting: 4:12pm", date: "2026-12-18T16:12:00-05:00", category: "candles", memo: "Parashat Vayigash" },
  { title: "Havdalah: 5:16pm", date: "2026-12-19T17:16:00-05:00", category: "havdalah", memo: null },
  { title: "Fast begins", date: "2026-12-20T05:48:00-05:00", category: "zmanim", memo: "Asara B'Tevet" },
  { title: "Fast ends", date: "2026-12-20T17:08:00-05:00", category: "zmanim", memo: "Asara B'Tevet" },
];

test("Friday night listing after candles is flagged, Saturday night is not", () => {
  const windows = pairWindows(items);
  const holyHour = flagEvent(
    { id: "1352", title: "Holy Hour", startKey: "20261218163000", endKey: "20261218203000", url: null },
    windows,
  );
  const comedy = flagEvent(
    { id: "1321", title: "Comedy", startKey: "20261219191500", endKey: "20261219230000", url: null },
    windows,
  );
  assert.equal(holyHour[0]?.kind, "during_shabbat");
  assert.equal(comedy.length, 0);
});

test("break-fast just after the fast is a confirm-before-you-eat note", () => {
  const flags = flagEvent(
    { id: "1356", title: "Sunday Break Fast Bbq", startKey: "20261220171500", endKey: "20261220191500", url: null },
    pairWindows(items),
  );
  assert.equal(flags.some((flag) => flag.kind === "during_fast"), false);
  assert.equal(flags.some((flag) => flag.kind === "just_after_fast"), true);
});

test("Shema comparison does not pretend to be a ruling", () => {
  const compared = compareToShema({
    shemaGra: "2026-12-19T09:34:00-05:00",
    shemaTanya: "2026-12-19T09:32:00-05:00",
    servicesAtMinutes: 10 * 60,
  });
  assert.equal(compared.servicesAfterGra, true);
  assert.match(compared.note, /not a ruling/i);
});
