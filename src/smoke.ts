import { thisShabbat, upcomingEvents } from "./live.js";

const events = await upcomingEvents({ days: 30, limit: 5 });
const shabbat = await thisShabbat();
console.log(JSON.stringify({
  eventCount: events.events.length,
  first: events.events[0]?.title ?? null,
  parsha: shabbat.parsha,
  candles: shabbat.candles,
  duringShabbat: shabbat.duringShabbat,
  errors: shabbat.errors,
}, null, 2));
