import { eventIcalUrl, googleCalendarUrl } from "./calendarLink.js";
import { cached } from "./cache.js";
import { friendText, holidayNote, subscribeLinks } from "./friendText.js";
import { extractClocks, nextMinyan } from "./minyan.js";
import { PLACES, eastSideWalk, findPlace, mapsLinks } from "./places.js";
import { classesOnDay, nearestByStreet, parshaCard, shabbatPhase, weekendChecklist, type Weekday } from "./today.js";
import {
  CLASSES,
  CONNECT,
  CONTACT,
  GIVERS,
  GIVING,
  MEZUZAH,
  MINYANIM,
  POLICY,
  RESTAURANTS,
  SHABBAT_SCHEDULE,
  SITE,
  newcomerPath,
  searchGuide,
} from "./content.js";
import { htmlToText, parseEventPage, parseShabbatPage } from "./html.js";
import { filterEvents, findEvent, parseIcal, type CypEvent } from "./ical.js";
import { addDaysToIsoDate, addDaysToKey, addHoursToKey, clockLabel, dateToNyKey, formatNy, isDuringShabbat, minutesUntil, nyIcalStamp, nyNowKey, nyParts } from "./time.js";
import { compareToShema, flagEvent, pairWindows } from "./watch.js";
import { LIMITS, missingPhrases } from "./check.js";
import { candleSubscribeUrl, giveFit, matchesWhen, priceHint, weekdayFromKey, weekendBounds, whichGroup } from "./fit.js";

const FIFTEEN_MIN = 15 * 60 * 1000;

export function baseUrl(): string {
  return (process.env.CYP_BASE_URL ?? SITE).replace(/\/$/, "");
}

async function fetchText(url: string, ttlMs = FIFTEEN_MIN): Promise<string> {
  return cached(url, ttlMs, async () => {
    const response = await fetch(url, {
      headers: {
        accept: "*/*",
        "user-agent": "cyp-ues-mcp/0.1 (unofficial; public pages only)",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    return response.text();
  });
}

export async function loadEvents(): Promise<CypEvent[]> {
  const url = process.env.CYP_ICAL_URL ?? `${baseUrl()}/civicrm/event/ical?reset=1`;
  const ics = await fetchText(url);
  return parseIcal(ics);
}

type HebcalItem = {
  title: string;
  date: string;
  category: string;
  memo?: string;
  hebrew?: string;
  subcat?: string;
  link?: string;
  leyning?: Record<string, unknown>;
};

type HebcalResponse = { items?: HebcalItem[]; location?: { tzid?: string; latitude?: number; longitude?: number } };

export async function loadHebcal(): Promise<HebcalResponse> {
  const lat = process.env.CYP_LAT ?? "40.7736";
  const lon = process.env.CYP_LON ?? "-73.9566";
  const url = `https://www.hebcal.com/shabbat?cfg=json&latitude=${lat}&longitude=${lon}&tzid=America/New_York&M=on&b=18`;
  const body = await fetchText(url, FIFTEEN_MIN);
  return JSON.parse(body) as HebcalResponse;
}

function publicEvent(event: CypEvent) {
  return {
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end,
    location: event.location,
    url: event.url,
    categories: event.categories,
    description: event.description,
    startKey: event.startKey,
    endKey: event.endKey,
  };
}

export async function upcomingEvents(input: { days?: number; query?: string; limit?: number }) {
  const days = input.days ?? 21;
  const nowKey = nyNowKey();
  const events = filterEvents(await loadEvents(), {
    nowKey,
    untilKey: addDaysToKey(nowKey, days),
    query: input.query,
    limit: input.limit ?? 15,
  });
  return {
    source: `${baseUrl()}/events`,
    ical: `${baseUrl()}/civicrm/event/ical?reset=1`,
    asOf: nyParts().isoDate,
    policy: POLICY.ages,
    events: events.map(publicEvent),
  };
}

export async function eventDetails(input: { id?: string; title?: string; url?: string }) {
  const events = await loadEvents();
  const event = findEvent(events, input);
  if (!event && !input.id && !input.url) {
    throw new Error("No matching event. Pass an id from upcoming_events, or a title.");
  }
  const id = input.id ?? event?.id;
  const pageUrl = input.url ?? event?.url ?? (id ? `${baseUrl()}/civicrm/event/info?reset=1&id=${id}` : null);
  let page = null;
  let pageError: string | null = null;
  if (pageUrl) {
    try {
      page = parseEventPage(await fetchText(pageUrl));
    } catch (error) {
      pageError = error instanceof Error ? error.message : "Could not read the event page.";
    }
  }
  return {
    policy: POLICY.ages,
    payments: POLICY.payments,
    event: event ? publicEvent(event) : null,
    page: page
      ? {
          title: page.title,
          when: page.when,
          location: page.location,
          description: page.description,
          fees: page.fees,
          registerUrls: page.registerUrls,
          icalUrl: page.icalUrl,
          googleCalendarUrl: page.googleCalendarUrl,
        }
      : null,
    pageError,
    url: pageUrl,
    note: "Fees and registration links come from the public event page. Submit them on that page, not in chat.",
  };
}

export async function calendarLinks(input: { id?: string; title?: string }) {
  const event = findEvent(await loadEvents(), input);
  if (!event) throw new Error("No matching event.");
  return {
    title: event.title,
    google: googleCalendarUrl({
      title: event.title,
      startStamp: event.startStamp,
      endStamp: event.endStamp,
      location: event.location,
      details: event.url,
    }),
    ical: event.id ? eventIcalUrl(baseUrl(), event.id) : `${baseUrl()}/civicrm/event/ical?reset=1`,
    url: event.url,
  };
}

export async function thisShabbat() {
  const errors: string[] = [];
  let hebcal: HebcalResponse | null = null;
  let pageTimes = null;
  try {
    hebcal = await loadHebcal();
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Hebcal unavailable");
  }
  try {
    pageTimes = parseShabbatPage(await fetchText(`${baseUrl()}/shabbat`));
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Shabbat page unavailable");
  }

  const items = hebcal?.items ?? [];
  const candles = items.find((item) => item.category === "candles");
  const havdalah = items.find((item) => item.category === "havdalah");
  const parsha = items.find((item) => item.category === "parashat");
  const nearby = items
    .filter((item) => item.category === "holiday" || item.subcat === "fast" || item.category === "zmanim")
    .map((item) => ({ title: item.title, date: item.date, memo: item.memo ?? null }));

  const hebcalCandles = candles?.title.match(/(\d{1,2}:\d{2}\s*[ap]m)/i)?.[1] ?? null;
  const hebcalHavdalah = havdalah?.title.match(/(\d{1,2}:\d{2}\s*[ap]m)/i)?.[1] ?? null;
  const mismatch = Boolean(
    pageTimes &&
      ((pageTimes.candles && hebcalCandles && clockLabel(pageTimes.candles) !== clockLabel(hebcalCandles)) ||
        (pageTimes.havdalah && hebcalHavdalah && clockLabel(pageTimes.havdalah) !== clockLabel(hebcalHavdalah))),
  );

  let weekendEvents: ReturnType<typeof publicEvent>[] = [];
  try {
    const nowKey = nyNowKey();
    weekendEvents = filterEvents(await loadEvents(), { nowKey, untilKey: addDaysToKey(nowKey, 8), limit: 8 }).map(publicEvent);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Events unavailable");
  }

  const during = isDuringShabbat(nyNowKey(), candles?.date ?? null, havdalah?.date ?? null);
  return {
    duringShabbat: during,
    shabbatMode: during
      ? "Shabbat has started. Share times and locations only. Do not suggest sending messages, paying, or RSVPing until after Havdalah."
      : null,
    candles: {
      hebcal: candles ? { title: candles.title, at: candles.date, memo: candles.memo ?? null } : null,
      cypPage: pageTimes?.candles ?? null,
    },
    havdalah: {
      hebcal: havdalah ? { title: havdalah.title, at: havdalah.date } : null,
      cypPage: pageTimes?.havdalah ?? null,
    },
    parsha: {
      hebcal: parsha ? { title: parsha.title, hebrew: parsha.hebrew ?? null, memo: parsha.memo ?? null } : null,
      cypPage: pageTimes?.parsha ?? null,
    },
    timesDisagree: mismatch,
    timesNote: mismatch
      ? "Hebcal and the CYP Shabbat page disagree. Use https://www.chabadyp.org/shabbat before Shabbat."
      : "Hebcal is for the Upper East Side at 18 minutes. Confirm on the CYP Shabbat page before Shabbat.",
    nearby,
    schedule: SHABBAT_SCHEDULE,
    thisWeekendOnTheCalendar: weekendEvents,
    locationNote:
      "The standing Shabbat page lists Friday night at 163 E 67th. A specific event page may say Park East, 164 E 68th. Use the event page for this week.",
    errors,
    policy: POLICY.ages,
  };
}

export async function weeklyBriefing() {
  const [shabbat, events] = await Promise.all([thisShabbat(), upcomingEvents({ days: 7, limit: 10 })]);
  const weekday = nyParts().weekday;
  const classHint =
    weekday === "Sun"
      ? "Torah Academy is the standing Sunday program, 9:45am–3:00pm."
      : weekday === "Mon"
        ? "Monday night is Women's Torah Class at 7:30pm and Men's Shiur at 8:00pm."
        : weekday === "Thu" || weekday === "Fri"
          ? "Shabbat is the main plan. Leave before candle lighting."
          : "Thursday Lunch and Learn is at 12:30pm if you want one weekday class.";
  return {
    weekday,
    classHint,
    shabbat,
    next7Days: events.events,
    flags: flagEventSpans(events.events, shabbat.nearby, shabbat.candles.hebcal?.at, shabbat.havdalah.hebcal?.at),
    policy: POLICY.ages,
  };
}

export function classes(query?: string) {
  const tokens = query?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  const classes = tokens.length
    ? CLASSES.filter((item) => tokens.every((token) => JSON.stringify(item).toLowerCase().includes(token)))
    : CLASSES;
  return {
    source: `${SITE}/classes`,
    zoom: CONTACT.zoom,
    zoomId: CONTACT.zoomId,
    classes,
    policy: POLICY.ages,
  };
}

export function connected() {
  return { ...CONNECT, contact: CONTACT, policy: POLICY };
}

export function give(interest?: string) {
  return { ...GIVING, matchedInterest: interest ?? null, policy: POLICY.payments };
}

export function minyanim(when = "all") {
  const all = {
    weekdayShacharit: MINYANIM.weekdayShacharit,
    weekdayMinchaMaariv: MINYANIM.weekdayMinchaMaariv,
    shabbatShacharit: MINYANIM.shabbatShacharit,
  };
  const key = when.replace(/-/g, "_");
  return {
    source: MINYANIM.source,
    asOf: MINYANIM.asOf,
    note: MINYANIM.note,
    minyanim: key === "all" ? all : { [key]: all[key as keyof typeof all] ?? all },
  };
}

export function kosher(kind = "all", query?: string) {
  const needle = query?.toLowerCase();
  const filter = <T extends { name: string; address: string }>(rows: T[]) =>
    needle ? rows.filter((row) => `${row.name} ${row.address}`.toLowerCase().includes(needle)) : rows;
  return {
    source: RESTAURANTS.source,
    asOf: RESTAURANTS.asOf,
    note: RESTAURANTS.note,
    dairy: kind === "meat" ? [] : filter(RESTAURANTS.dairy),
    meat: kind === "dairy" ? [] : filter(RESTAURANTS.meat),
  };
}

export function searchCyp(query: string) {
  return {
    query,
    matches: searchGuide(query),
    note: "Static guide only. For dated programs, also call upcoming_events.",
    policy: POLICY.unofficial,
  };
}

function coords(): { lat: string; lon: string } {
  return { lat: process.env.CYP_LAT ?? "40.7736", lon: process.env.CYP_LON ?? "-73.9566" };
}

const ZMANIM = [
  ["sunrise", "Sunrise"],
  ["sofZmanShma", "Sof zman Shema (Gra)"],
  ["sofZmanShmaBaalHatanya", "Sof zman Shema (Baal HaTanya)"],
  ["sofZmanTfilla", "Sof zman tefilla (Gra)"],
  ["sofZmanTfilaBaalHatanya", "Sof zman tefilla (Baal HaTanya)"],
  ["chatzot", "Chatzot"],
  ["minchaGedola", "Mincha gedola"],
  ["minchaGedolaBaalHatanya", "Mincha gedola (Baal HaTanya)"],
  ["plagHaMincha", "Plag hamincha"],
  ["sunset", "Sunset"],
  ["tzaisBaalHatanya", "Tzeit (Baal HaTanya)"],
  ["tzeit85deg", "Tzeit 8.5°"],
] as const;

export async function jewishCalendar(days = 45) {
  const today = nyParts().isoDate;
  const end = addDaysToIsoDate(today, days);
  const { lat, lon } = coords();
  const errors: string[] = [];
  let hebrew: Record<string, unknown> | null = null;
  let zmanim: { label: string; at: string; display: string }[] = [];
  let items: HebcalItem[] = [];
  try {
    hebrew = JSON.parse(
      await fetchText(`https://www.hebcal.com/converter?cfg=json&g2h=1&strict=1&date=${today}`),
    ) as Record<string, unknown>;
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Hebrew date unavailable");
  }
  try {
    const body = JSON.parse(
      await fetchText(
        `https://www.hebcal.com/zmanim?cfg=json&latitude=${lat}&longitude=${lon}&tzid=America/New_York&date=${today}`,
      ),
    ) as { times?: Record<string, string> };
    zmanim = ZMANIM.flatMap(([key, label]) => {
      const at = body.times?.[key];
      return at ? [{ label, at, display: formatNy(new Date(at)) }] : [];
    });
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Zmanim unavailable");
  }
  try {
    const body = JSON.parse(
      await fetchText(
        `https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&nx=on&mf=on&ss=on&s=on&c=on&M=on&geo=pos&latitude=${lat}&longitude=${lon}&tzid=America/New_York&start=${today}&end=${end}`,
      ),
    ) as HebcalResponse;
    items = (body.items ?? []).filter((item) =>
      ["holiday", "candles", "havdalah", "roshchodesh", "mevarchim", "zmanim"].includes(item.category),
    );
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Holiday calendar unavailable");
  }
  return {
    today,
    hebrewDate: typeof hebrew?.hebrew === "string" ? hebrew.hebrew : null,
    zmanim,
    upcoming: items.slice(0, 40).map((item) => ({
      title: item.title,
      date: item.date,
      category: item.category,
      memo: item.memo ?? null,
    })),
    source: "https://www.hebcal.com",
    note: "Zmanim are for the Upper East Side. CYP candle lighting uses 18 minutes. Confirm Shabbat times on the CYP page.",
    errors,
  };
}

export async function monthAhead(days = 45) {
  const [calendar, events] = await Promise.all([
    jewishCalendar(days),
    upcomingEvents({ days, limit: 40 }).catch(() => ({ events: [] as ReturnType<typeof publicEvent>[] })),
  ]);
  return {
    days,
    hebrewDate: calendar.hebrewDate,
    holidaysAndShabbat: calendar.upcoming,
    cypEvents: events.events,
    note: "Holidays are from Hebcal. CYP events are from the public calendar. They are not the same list.",
    errors: calendar.errors,
  };
}

export async function holidayPrep() {
  const calendar = await jewishCalendar(90);
  const next = calendar.upcoming.find((item) => item.category === "holiday");
  if (!next) return { next: null, note: "No holiday in the next 90 days from Hebcal.", cypEvents: [] };
  const norm = (value: string) => value.toLowerCase().replace(/['’]/g, "");
  const fastTimes = calendar.upcoming.filter(
    (item) => item.category === "zmanim" && item.memo && (norm(item.memo).includes(norm(next.title)) || norm(next.title).includes(norm(item.memo))),
  );
  const events = await upcomingEvents({ days: 90, query: next.title.split(/\s+/)[0], limit: 5 }).catch(() => ({
    events: [] as ReturnType<typeof publicEvent>[],
  }));
  return {
    next,
    fastTimes,
    note: holidayNote(`${next.title} ${next.memo ?? ""}`),
    cypEvents: events.events,
    source: "https://www.hebcal.com",
  };
}

export async function leaveBy(input: { fromStreet?: number; bufferMinutes?: number }) {
  const shabbat = await thisShabbat();
  const candleAt = shabbat.candles.hebcal?.at ?? null;
  const buffer = input.bufferMinutes ?? 45;
  const place = PLACES[0];
  const maps = mapsLinks(place.address);
  if (!candleAt) {
    return { error: "Candle lighting time is unavailable. Check https://www.chabadyp.org/shabbat", shabbat };
  }
  const leave = new Date(new Date(candleAt).getTime() - buffer * 60_000);
  const walk = input.fromStreet ? eastSideWalk(input.fromStreet, place.street) : null;
  return {
    duringShabbat: shabbat.duringShabbat,
    shabbatMode: shabbat.shabbatMode,
    candles: shabbat.candles,
    leaveBy: formatNy(leave),
    minutesUntilCandles: minutesUntil(candleAt),
    bufferMinutes: buffer,
    destination: place,
    maps,
    walk,
    thisWeekend: shabbat.thisWeekendOnTheCalendar,
    note: shabbat.duringShabbat
      ? "Shabbat has started. Do not travel for an errand. This leave-by time is for next week only after you confirm the next candle lighting."
      : "Leave-by is candle lighting minus your buffer. The walk estimate ignores avenues. Confirm candles on the CYP page.",
  };
}

export async function directions(input: { place?: string; address?: string; id?: string; title?: string }) {
  if (input.address) {
    return { query: input.address, maps: mapsLinks(input.address), note: "Link only. Nothing was saved." };
  }
  if (input.place) {
    const place = findPlace(input.place);
    if (!place) return { error: "Unknown place. Use friday-night, park-east, or chabad.", places: PLACES };
    return { place, maps: mapsLinks(place.address) };
  }
  const event = findEvent(await loadEvents(), input);
  if (!event?.location) throw new Error("No event with a location. Pass a place or an address.");
  return { event: publicEvent(event), maps: mapsLinks(event.location) };
}

export async function comingMinyan() {
  const shabbat = await thisShabbat().catch(() => null);
  return {
    ...nextMinyan({
      weekdayShacharit: MINYANIM.weekdayShacharit,
      weekdayMinchaMaariv: MINYANIM.weekdayMinchaMaariv,
      shabbatShacharit: MINYANIM.shabbatShacharit,
      candleAt: shabbat?.candles.hebcal?.at ?? null,
    }),
    source: MINYANIM.source,
    asOf: MINYANIM.asOf,
  };
}

export async function copyForFriends(title?: string) {
  const shabbat = await thisShabbat();
  const event = title ? findEvent(await loadEvents(), { title }) : null;
  return friendText({
    parsha: shabbat.parsha.hebcal?.title ?? shabbat.parsha.cypPage,
    candles: shabbat.candles.hebcal?.title ?? shabbat.candles.cypPage,
    havdalah: shabbat.havdalah.hebcal?.title ?? shabbat.havdalah.cypPage,
    fridayPlace: "163 E 67th Street. Time varies; use this week's event page.",
    event: event
      ? { title: event.title, start: event.start, location: event.location, url: event.url }
      : null,
    duringShabbat: shabbat.duringShabbat,
  });
}

export function calendarSubscription() {
  return subscribeLinks(baseUrl());
}

export async function shabbatStatus() {
  const shabbat = await thisShabbat();
  const candleAt = shabbat.candles.hebcal?.at ?? null;
  const havdalahAt = shabbat.havdalah.hebcal?.at ?? null;
  const minutesUntilCandles = candleAt ? minutesUntil(candleAt) : null;
  const minutesUntilHavdalah = havdalahAt ? minutesUntil(havdalahAt) : null;
  const phase = shabbatPhase(shabbat.duringShabbat, minutesUntilCandles);
  return {
    phase,
    duringShabbat: shabbat.duringShabbat,
    shabbatMode: shabbat.shabbatMode,
    minutesUntilCandles,
    minutesUntilHavdalah,
    candles: shabbat.candles,
    havdalah: shabbat.havdalah,
    parsha: shabbat.parsha.hebcal?.title ?? shabbat.parsha.cypPage,
    act: phase === "during" ? "Share times and locations only until after Havdalah." : "RSVP and payment links are for before candle lighting.",
  };
}

export async function thisParsha() {
  const hebcal = await loadHebcal();
  const parsha = hebcal.items?.find((item) => item.category === "parashat") ?? null;
  return {
    card: parshaCard(parsha),
    source: "https://www.hebcal.com",
  };
}

export async function todayAtCyp(weekday?: Weekday) {
  const parts = nyParts();
  const day = weekday ?? (parts.weekday as Weekday);
  const { today, daily } = classesOnDay(day, CLASSES);
  const dayKey = weekday ? null : parts.isoDate.replace(/-/g, "");
  const events = dayKey
    ? (await loadEvents().catch(() => [])).filter((event) => event.startKey.startsWith(dayKey)).map(publicEvent)
    : [];
  return {
    weekday: day,
    date: parts.isoDate,
    standing: today,
    dailyZoom: daily,
    zoom: CONTACT.zoom,
    eventsToday: events,
    friday: day === "Fri" ? "Call leave_by before you head out. Friday night time varies." : null,
    shabbat: day === "Sat" ? "Use shabbat_status. Do not send messages or pay until after Havdalah." : null,
    classes: `${SITE}/classes`,
    policy: POLICY.ages,
  };
}

export async function beforeYouGo(input: { id?: string; title?: string }) {
  const details = await eventDetails(input);
  const location = details.page?.location ?? details.event?.location ?? null;
  const status = await shabbatStatus().catch(() => null);
  return {
    event: details.event,
    when: details.page?.when ?? details.event?.start ?? null,
    location,
    fees: details.page?.fees ?? [],
    registerUrls: details.page?.registerUrls ?? [],
    maps: location ? mapsLinks(location) : null,
    shabbat: status,
    policy: POLICY.ages,
    payments: POLICY.payments,
    note: "Open the register link yourself. This server does not RSVP or take payment.",
  };
}

export function newApartment(fromStreet: number) {
  return {
    fromStreet,
    closestWeekdayShacharit: nearestByStreet(fromStreet, MINYANIM.weekdayShacharit),
    closestShabbatMorning: nearestByStreet(fromStreet, MINYANIM.shabbatShacharit),
    walkToFridayNight: eastSideWalk(fromStreet, 67),
    walkToChabad: eastSideWalk(fromStreet, 77),
    mezuzah: { source: MEZUZAH.source, purchase: MEZUZAH.purchase, sponsor: MEZUZAH.sponsor, office: MEZUZAH.officeEmail },
    shabbat: `${SITE}/shabbat`,
    connect: `${SITE}/connect`,
    note: "Closest means fewest blocks to a shul CYP listed. It is not a recommendation of nusach, and it is not turn-by-turn directions. Confirm times on the Jewish UES page.",
    source: MINYANIM.source,
  };
}

export async function candlesAhead(count = 4) {
  const calendar = await jewishCalendar(Math.min(120, count * 10 + 7));
  const candles = calendar.upcoming.filter((item) => item.category === "candles").slice(0, count);
  return {
    candles,
    source: "https://www.hebcal.com",
    confirm: `${SITE}/shabbat`,
    note: "These are Hebcal times for the Upper East Side at 18 minutes. Confirm the coming Shabbat on the CYP page.",
  };
}

export async function weekendPlan(fromStreet?: number) {
  const [status, shabbat, parsha] = await Promise.all([shabbatStatus(), thisShabbat(), thisParsha()]);
  const leave = await leaveBy({ fromStreet, bufferMinutes: 45 });
  return {
    phase: status.phase,
    parsha: parsha.card?.title ?? status.parsha,
    parshaLink: parsha.card?.link ?? null,
    candles: status.candles,
    havdalah: status.havdalah,
    leaveBy: "error" in leave ? null : leave.leaveBy,
    walk: "walk" in leave ? leave.walk : null,
    fridayEvents: shabbat.thisWeekendOnTheCalendar,
    saturday: shabbat.schedule.saturday,
    nearby: shabbat.nearby,
    checklist: weekendChecklist(status.duringShabbat),
    flags: flagEventSpans(shabbat.thisWeekendOnTheCalendar, shabbat.nearby, shabbat.candles.hebcal?.at, shabbat.havdalah.hebcal?.at),
    shabbatMode: status.shabbatMode,
    policy: POLICY.ages,
  };
}

function flagEventSpans(
  events: { id: string | null; title: string; url: string | null; startKey: string; endKey: string }[],
  nearby: { title: string; date: string; memo: string | null }[],
  candleAt: string | null | undefined,
  havdalahAt: string | null | undefined,
) {
  const items = [
    ...(candleAt ? [{ title: "Candle lighting", date: candleAt, category: "candles", memo: null }] : []),
    ...(havdalahAt ? [{ title: "Havdalah", date: havdalahAt, category: "havdalah", memo: null }] : []),
    ...nearby.map((item) => ({ ...item, category: /fast/i.test(item.title) ? "zmanim" : "holiday" })),
  ];
  const windows = pairWindows(items);
  return events.flatMap((event) => flagEvent(event, windows));
}

export async function watchouts(days = 21) {
  const [events, calendar] = await Promise.all([upcomingEvents({ days, limit: 20 }), jewishCalendar(days)]);
  const windows = pairWindows(calendar.upcoming.map((item) => ({ ...item, memo: item.memo })));
  const flags = events.events.flatMap((event) => flagEvent(event, windows));
  return {
    flags,
    windows: windows.map((window) => ({ kind: window.kind, label: window.label })),
    note: "Flags compare public event times with Hebcal. They are not a ruling, and they do not RSVP for you.",
    errors: calendar.errors,
  };
}

export async function shabbatMorning() {
  const hebcal = await loadHebcal();
  const parsha = hebcal.items?.find((item) => item.category === "parashat");
  const date = parsha?.date.slice(0, 10);
  if (!date) throw new Error("Shabbat morning date is unavailable.");
  const { lat, lon } = coords();
  const body = JSON.parse(
    await fetchText(`https://www.hebcal.com/zmanim?cfg=json&latitude=${lat}&longitude=${lon}&tzid=America/New_York&date=${date}`),
  ) as { times?: Record<string, string> };
  const shemaGra = body.times?.sofZmanShma ?? null;
  const shemaTanya = body.times?.sofZmanShmaBaalHatanya ?? null;
  const compared = compareToShema({ shemaGra, shemaTanya, servicesAtMinutes: 10 * 60 });
  const earlier = MINYANIM.shabbatShacharit.flatMap((row) => {
    const first = extractClocks(row.time)[0];
    if (!first || !shemaGra) return [];
    const shemaMinutes = Number(dateToNyKey(new Date(shemaGra)).slice(8, 10)) * 60 + Number(dateToNyKey(new Date(shemaGra)).slice(10, 12));
    const listed = first.hour * 60 + first.minute;
    return listed < shemaMinutes ? [{ name: row.name, time: first.label, address: row.address }] : [];
  });
  return {
    date,
    parsha: parsha?.title ?? null,
    sofZmanShmaGra: shemaGra ? formatNy(new Date(shemaGra)) : null,
    sofZmanShmaBaalHaTanya: shemaTanya ? formatNy(new Date(shemaTanya)) : null,
    cypSchedule: SHABBAT_SCHEDULE.saturday.schedule,
    servicesListedAt: "10:00 AM",
    compared,
    earlierListedMinyanim: earlier,
    source: "https://www.hebcal.com",
    cypSource: SHABBAT_SCHEDULE.source,
  };
}

export async function reminderLinks(fromStreet?: number) {
  const shabbat = await thisShabbat();
  const candleAt = shabbat.candles.hebcal?.at;
  const links = [];
  if (candleAt) {
    const leave = new Date(new Date(candleAt).getTime() - 45 * 60_000);
    links.push({
      title: "Leave for Shabbat",
      when: formatNy(leave),
      google: googleCalendarUrl({
        title: "Leave for CYP Shabbat",
        startStamp: nyIcalStamp(leave),
        endStamp: nyIcalStamp(new Date(leave.getTime() + 15 * 60_000)),
        location: "163 East 67th Street, New York, NY",
        details: `Candles ${shabbat.candles.hebcal?.title ?? ""}. Confirm https://www.chabadyp.org/shabbat`,
      }),
    });
  }
  const fast = shabbat.nearby.find((item) => /fast begins/i.test(item.title));
  if (fast) {
    const start = new Date(fast.date);
    links.push({
      title: fast.memo ? `${fast.memo} begins` : fast.title,
      when: formatNy(start),
      google: googleCalendarUrl({
        title: fast.memo ? `${fast.memo} fast begins` : "Fast begins",
        startStamp: nyIcalStamp(start),
        endStamp: nyIcalStamp(new Date(start.getTime() + 15 * 60_000)),
        details: "Time from Hebcal. This link does not add the event unless you open it and save.",
      }),
    });
  }
  return {
    links,
    walk: fromStreet ? eastSideWalk(fromStreet, 67) : null,
    note: "These are Google Calendar template links. Nothing is saved until you open one and confirm.",
  };
}

export async function specialListings() {
  const events = await loadEvents();
  const course = events.find((event) => /hebrew reading/i.test(event.title)) ?? null;
  const trip = events.find((event) => /greece|pesach/i.test(event.title)) ?? null;
  return {
    course: course
      ? {
          ...publicEvent(course),
          note: /14 weeks/i.test(course.description ?? "")
            ? "The description says 14 weeks. The calendar feed has one date, so later Sundays are not confirmed here."
            : "Only the dated listing is confirmed.",
        }
      : null,
    trip: trip
      ? {
          ...publicEvent(trip),
          note: "Official listing only. This server does not book travel, hotels, or seats.",
        }
      : null,
  };
}

export async function fridayArrival(fromStreet?: number) {
  const shabbat = await thisShabbat();
  const leave = await leaveBy({ fromStreet, bufferMinutes: 45 });
  const candleDay = shabbat.candles.hebcal?.at?.slice(0, 10).replace(/-/g, "") ?? "";
  const friday = shabbat.thisWeekendOnTheCalendar.filter((event) => candleDay && event.startKey.startsWith(candleDay));
  const flags = flagEventSpans(friday, shabbat.nearby, shabbat.candles.hebcal?.at, shabbat.havdalah.hebcal?.at);
  const first = friday[0];
  const details = first?.id ? await eventDetails({ id: first.id }).catch(() => null) : null;
  const location = details?.page?.location ?? first?.location ?? "164 East 68th Street, New York, NY";
  return {
    candles: shabbat.candles,
    havdalah: shabbat.havdalah,
    leaveBy: "leaveBy" in leave ? leave.leaveBy : null,
    minutesUntilCandles: "minutesUntilCandles" in leave ? leave.minutesUntilCandles : null,
    walk: "walk" in leave ? leave.walk : null,
    duringShabbat: shabbat.duringShabbat,
    shabbatMode: shabbat.shabbatMode,
    fridayEvents: friday,
    flags,
    registerUrls: details?.page?.registerUrls ?? [],
    fees: details?.page?.fees ?? [],
    maps: mapsLinks(location),
    note: flags.some((flag) => flag.kind === "during_shabbat")
      ? "The Friday listing starts after candle lighting. Arrive before candles. This server does not RSVP."
      : "Confirm the Friday time on the event page. This server does not RSVP.",
    policy: POLICY.ages,
  };
}

export async function whatItCosts(limit = 4) {
  const listed = await upcomingEvents({ days: 45, limit });
  const events = await Promise.all(
    listed.events.map(async (event) => {
      if (!event.id) return { title: event.title, when: event.start, fees: [], registerUrls: [], note: "No public event id." };
      try {
        const page = await eventDetails({ id: event.id });
        const fees = page.page?.fees ?? [];
        return {
          title: event.title,
          when: event.start,
          url: event.url,
          fees,
          registerUrls: page.page?.registerUrls ?? [],
          note: fees.length ? "Fees are listed on the public page. Pay there, not here." : "No fee table on the public page.",
        };
      } catch (error) {
        return {
          title: event.title,
          when: event.start,
          url: event.url,
          fees: [],
          registerUrls: [],
          note: error instanceof Error ? error.message : "Could not read the event page.",
        };
      }
    }),
  );
  return { events, payments: POLICY.payments };
}

export async function tripShabbat() {
  const events = await loadEvents();
  const trip = events.find((event) => /greece|pesach/i.test(event.title));
  if (!trip) return { trip: null, note: "No Pesach trip is on the public calendar." };
  const start = `${trip.startStamp.slice(0, 4)}-${trip.startStamp.slice(4, 6)}-${trip.startStamp.slice(6, 8)}`;
  const endStamp = trip.endStamp ?? trip.startStamp;
  const end = `${endStamp.slice(0, 4)}-${endStamp.slice(4, 6)}-${endStamp.slice(6, 8)}`;
  const body = JSON.parse(
    await fetchText(
      `https://www.hebcal.com/hebcal?v=1&cfg=json&maj=on&min=on&ss=on&c=on&M=on&geonameid=735914&start=${start}&end=${end}`,
    ),
  ) as HebcalResponse;
  const times = (body.items ?? [])
    .filter((item) => item.category === "candles" || item.category === "havdalah" || item.category === "holiday")
    .map((item) => ({ title: item.title, date: item.date, category: item.category }));
  return {
    trip: publicEvent(trip),
    place: "Mediterranean Village Hotel & Spa, Paralia Katerinis, 60100, Greece",
    infoPage: `${baseUrl()}/event/greece`,
    infoNote: "The CYP page says it is for information only and you cannot register there.",
    externalListing: "https://kangourouclub.com/pessah-greece/?lang=en",
    times,
    timezone: body.location?.tzid ?? "Europe/Athens",
    note: "These candle times are Hebcal for Kateríni, the city next to Paralia Katerinis. They are not Upper East Side times. This server does not book the trip.",
    policy: POLICY.ages,
  };
}

export async function freshness() {
  const errors: string[] = [];
  const pages: { url: string; missing: string[] }[] = [];
  const checks = [
    { path: "/classes", phrases: ["Lunch and Learn", "Women's Torah Class", "Men's Shiur"] },
    { path: "/shabbat", phrases: ["163 E 67th", "Holy Hour", "Light candles"] },
  ];
  for (const check of checks) {
    try {
      const html = htmlToText(await fetchText(`${baseUrl()}${check.path}`));
      pages.push({ url: `${baseUrl()}${check.path}`, missing: missingPhrases(html, check.phrases) });
    } catch (error) {
      errors.push(error instanceof Error ? error.message : `Could not fetch ${check.path}`);
    }
  }
  return {
    snapshot: "2026-12-17",
    pages,
    stale: pages.some((page) => page.missing.length > 0) || errors.length > 0,
    errors,
    note: "Standing classes and the Shabbat schedule are copied in this server. If a phrase is missing, the live page has changed and the copied guide may be wrong.",
  };
}

export function limits() {
  return LIMITS;
}

export async function happeningSoon(hours = 18) {
  const nowKey = nyNowKey();
  const untilKey = addHoursToKey(nowKey, hours);
  const events = (await loadEvents()).filter((event) => event.endKey >= nowKey && event.startKey <= untilKey).map(publicEvent);
  const shabbat = await thisShabbat().catch(() => null);
  const flags = shabbat
    ? flagEventSpans(events, shabbat.nearby, shabbat.candles.hebcal?.at, shabbat.havdalah.hebcal?.at)
    : [];
  return {
    hours,
    events,
    flags,
    note: events.length ? "These are public listings in the window. Confirm the page before you go." : "Nothing on the public CYP calendar in that window.",
  };
}

export async function pickOption(input: { when?: "tonight" | "weekend" | "sunday" | "weeknight" | "any"; budget?: "free" | "paid" | "any" }) {
  const when = input.when ?? "any";
  const budget = input.budget ?? "any";
  const events = when === "tonight" ? (await happeningSoon(18)).events : (await upcomingEvents({ days: 21, limit: 20 })).events;
  const parts = nyParts();
  const weekend = weekendBounds(parts.isoDate, parts.weekday as Weekday);
  const chosen = events.filter((event) => {
    if (when === "weekend" && (event.startKey < weekend.startKey || event.startKey > weekend.endKey)) return false;
    if (when !== "tonight" && when !== "any" && when !== "weekend" && !matchesWhen(weekdayFromKey(event.startKey), when)) return false;
    const hint = priceHint(`${event.title} ${event.description ?? ""}`);
    if (budget === "any") return true;
    if (budget === "paid") return hint !== "free";
    return hint !== "paid";
  });
  return {
    when,
    budget,
    options: chosen.slice(0, 5).map((event) => ({
      ...event,
      price: priceHint(`${event.title} ${event.description ?? ""}`),
    })),
    standing: when === "sunday" ? classesOnDay("Sun", CLASSES).today : when === "weeknight" ? CLASSES.filter((item) => /monday|tuesday|wednesday|thursday/i.test(item.when ?? "")) : [],
    note: "Price is unknown unless the calendar text says so. Call what_it_costs before assuming an event is free. This does not RSVP.",
  };
}

export function givingFit(input: { amount?: number; cadence?: "monthly" | "annual" | "once"; intent?: string }) {
  return { ...giveFit(input), payments: POLICY.payments };
}

export function groupFor(intent: string) {
  return whichGroup(intent);
}

export function shabbatSubscribe() {
  const { lat, lon } = coords();
  return candleSubscribeUrl(lat, lon);
}

export async function weekCard() {
  const [shabbat, events, today, soon] = await Promise.all([
    thisShabbat(),
    upcomingEvents({ days: 7, limit: 8 }),
    todayAtCyp(),
    happeningSoon(18),
  ]);
  return {
    phase: shabbat.duringShabbat ? "during" : "before-or-weekday",
    parsha: shabbat.parsha.hebcal?.title ?? shabbat.parsha.cypPage,
    candles: shabbat.candles,
    havdalah: shabbat.havdalah,
    today: { weekday: today.weekday, standing: today.standing, events: today.eventsToday },
    soon: soon.events,
    next7Days: events.events,
    flags: flagEventSpans(events.events, shabbat.nearby, shabbat.candles.hebcal?.at, shabbat.havdalah.hebcal?.at),
    saturday: shabbat.schedule.saturday,
    policy: POLICY.ages,
    note: "One card for the week. For fees call what_it_costs. For a street-by-street leave-by, call friday_arrival.",
  };
}

export async function visitorGuide() {
  const shabbat = await thisShabbat();
  return {
    welcome: "CYP UES is the young-professional community at Chabad on the Upper East Side.",
    policy: POLICY.ages,
    shabbat,
    places: PLACES.map((place) => ({ ...place, maps: mapsLinks(place.address) })),
    minyanim: `${SITE}/jewish-upper-east-side`,
    food: {
      source: RESTAURANTS.source,
      note: "The kosher list is for the neighborhood. Do not assume a restaurant is open on Shabbat.",
    },
    connect: CONNECT.source,
  };
}

export { GIVERS, MEZUZAH, POLICY, newcomerPath, PLACES };
