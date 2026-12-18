import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { WEEKDAYS } from "./today.js";
import { GIVERS, MEZUZAH, POLICY, newcomerPath } from "./content.js";
import {
  calendarLinks,
  calendarSubscription,
  classes,
  comingMinyan,
  connected,
  copyForFriends,
  directions,
  eventDetails,
  give,
  holidayPrep,
  jewishCalendar,
  kosher,
  leaveBy,
  minyanim,
  monthAhead,
  searchCyp,
  thisShabbat,
  upcomingEvents,
  visitorGuide,
  weekendPlan,
  weeklyBriefing,
  shabbatStatus,
  thisParsha,
  todayAtCyp,
  beforeYouGo,
  newApartment,
  candlesAhead,
  watchouts,
  shabbatMorning,
  reminderLinks,
  specialListings,
  fridayArrival,
  whatItCosts,
  tripShabbat,
  freshness,
  limits,
  happeningSoon,
  pickOption,
  givingFit,
  groupFor,
  shabbatSubscribe,
  weekCard,
} from "./live.js";

const INSTRUCTIONS = `Unofficial read-only guide to Chabad Young Professionals UES (chabadyp.org), for Jews ages 21–38 on Manhattan's Upper East Side.

Use tools for times, events, prices, and links. Do not invent them.
If asked to RSVP, pay, book, text, match people, or rule on halacha, call limits and stop.
Greece candle times come from trip_shabbat and are not New York times.
Do not collect age, identity, or contact details. Do not look up or match members, donors, hosts, or shidduch contacts.
Do not take payment details or submit RSVPs. Return the official URL.
If a tool says Shabbat has started, share times and locations only until after Havdalah.
copy_for_friends returns text for the user to copy. Never send, post, or text it yourself.
leave_by is a buffer plus a rough block count, not directions. Cite the source URL in the tool result.
If Hebcal and the CYP page disagree, show both and tell the user to confirm on https://www.chabadyp.org/shabbat.
This server is not operated by CYP.`;

function ok(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}

function fail(error: unknown) {
  const message = error instanceof Error ? error.message : "Request failed.";
  return { isError: true, content: [{ type: "text" as const, text: message }] };
}

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true };
const local = { ...readOnly, openWorldHint: false };

export function createCypServer(): McpServer {
  const server = new McpServer({ name: "cyp-ues", version: "0.6.0" }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "this_shabbat",
    {
      title: "This Shabbat",
      description: "Candle lighting, Havdalah, parsha, CYP Friday/Saturday schedule, and nearby fasts or holidays. Read-only.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await thisShabbat());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "upcoming_events",
    {
      title: "Upcoming events",
      description: "Upcoming public CYP UES events from the CiviCRM iCal feed. Does not include private registrations.",
      inputSchema: {
        days: z.coerce.number().int().min(1).max(120).optional().describe("Days ahead. Default 21."),
        query: z.string().optional().describe("Words to match in the title, place, or description."),
        limit: z.coerce.number().int().min(1).max(40).optional().describe("Max events. Default 15."),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await upcomingEvents(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "event_details",
    {
      title: "Event details",
      description: "One public event: time, place, fees, and official register links. Does not RSVP.",
      inputSchema: {
        id: z.string().optional().describe("CiviCRM event id from upcoming_events."),
        title: z.string().optional().describe("Event title, or part of it."),
        url: z.string().optional().describe("Public event URL."),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await eventDetails(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "weekly_briefing",
    {
      title: "Weekly briefing",
      description: "This Shabbat plus CYP events in the next 7 days.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await weeklyBriefing());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "classes",
    {
      title: "Classes",
      description: "Standing CYP classes, Zoom, and class WhatsApp links published on the classes page.",
      inputSchema: { query: z.string().optional() },
      annotations: local,
    },
    async ({ query }) => ok(classes(query)),
  );

  server.registerTool(
    "get_connected",
    {
      title: "Get connected",
      description: "Official email, WhatsApp, office, and social links. Does not join groups or share contacts.",
      annotations: local,
    },
    async () => ok(connected()),
  );

  server.registerTool(
    "newcomer_path",
    {
      title: "Newcomer path",
      description: "A short first-month path from published programs. Not personalized matching.",
      inputSchema: {
        interest: z.string().optional().describe("Optional: hebrew, weekday, shabbat, host, guest, giving, couples, new."),
      },
      annotations: local,
    },
    async ({ interest }) => ok({ ...newcomerPath(interest), policy: POLICY.ages }),
  );

  server.registerTool(
    "minyanim",
    {
      title: "UES minyanim",
      description: "Weekday and Shabbat minyanim as published on CYP's Jewish UES page. Confirm with the shul.",
      inputSchema: {
        when: z.enum(["all", "weekday_shacharit", "weekday_mincha_maariv", "shabbat_shacharit"]).optional(),
      },
      annotations: local,
    },
    async ({ when }) => ok(minyanim(when)),
  );

  server.registerTool(
    "kosher_nearby",
    {
      title: "Kosher nearby",
      description: "Kosher restaurants CYP lists on the Upper East Side. Confirm certification before you eat.",
      inputSchema: {
        kind: z.enum(["all", "dairy", "meat"]).optional(),
        query: z.string().optional(),
      },
      annotations: local,
    },
    async ({ kind, query }) => ok(kosher(kind, query)),
  );

  server.registerTool(
    "ways_to_give",
    {
      title: "Ways to give",
      description: "Donate, matching campaign, membership, clubs, and sponsorship links. Does not take payment.",
      inputSchema: { interest: z.string().optional() },
      annotations: local,
    },
    async ({ interest }) => ok(give(interest)),
  );

  server.registerTool(
    "mezuzah",
    {
      title: "Mezuzah program",
      description: "CYP mezuzah purchase, sponsorship, checking, and the published contact.",
      annotations: local,
    },
    async () => ok(MEZUZAH),
  );

  server.registerTool(
    "shabbat_across_ues",
    {
      title: "Shabbat Across the UES",
      description: "Host and guest signup links for CYP Givers. Does not match people.",
      annotations: local,
    },
    async () => ok({ ...GIVERS, policy: POLICY.people }),
  );

  server.registerTool(
    "add_to_calendar",
    {
      title: "Add to calendar",
      description: "Google Calendar and iCal links for one public event. Does not write the user's calendar.",
      inputSchema: {
        id: z.string().optional(),
        title: z.string().optional(),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await calendarLinks(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "search_cyp",
    {
      title: "Search the CYP guide",
      description: "Search the standing guide: classes, Shabbat, giving, minyanim, and kosher lists.",
      inputSchema: { query: z.string().min(2) },
      annotations: local,
    },
    async ({ query }) => ok(searchCyp(query)),
  );

  server.registerTool(
    "jewish_calendar",
    {
      title: "Jewish calendar",
      description: "Hebrew date, Upper East Side zmanim, and upcoming Shabbat and holiday times from Hebcal.",
      inputSchema: { days: z.coerce.number().int().min(7).max(120).optional() },
      annotations: readOnly,
    },
    async ({ days }) => {
      try {
        return ok(await jewishCalendar(days));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "month_ahead",
    {
      title: "Month ahead",
      description: "Hebcal holidays and public CYP events side by side. They are separate lists.",
      inputSchema: { days: z.coerce.number().int().min(7).max(120).optional() },
      annotations: readOnly,
    },
    async ({ days }) => {
      try {
        return ok(await monthAhead(days));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "holiday_prep",
    {
      title: "Next holiday",
      description: "The next holiday or fast on Hebcal, plus any matching public CYP event. Does not give medical or travel instructions.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await holidayPrep());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "next_minyan",
    {
      title: "Next minyan",
      description: "Next minyan from CYP's published Jewish UES list. Omits Friday times after candle lighting. Confirm with the shul.",
      annotations: local,
    },
    async () => {
      try {
        return ok(await comingMinyan());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "leave_by",
    {
      title: "When to leave",
      description: "Candle lighting minus a buffer, with a rough Upper East Side walk estimate if you pass a street number. Not directions.",
      inputSchema: {
        fromStreet: z.coerce.number().int().min(1).max(220).optional().describe("East-side street number, such as 86."),
        bufferMinutes: z.coerce.number().int().min(15).max(180).optional().describe("Minutes before candles. Default 45."),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await leaveBy(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "directions",
    {
      title: "Map links",
      description: "Google and Apple Maps links for a CYP place, an event, or an address the user just typed. Does not save the address.",
      inputSchema: {
        place: z.string().optional().describe("friday-night, park-east, or chabad."),
        address: z.string().optional(),
        id: z.string().optional(),
        title: z.string().optional(),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await directions(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "copy_for_friends",
    {
      title: "Copy for friends",
      description: "A Shabbat or event blurb the user can copy. Does not text, email, or post it.",
      inputSchema: { title: z.string().optional().describe("Optional event title to feature.") },
      annotations: readOnly,
    },
    async ({ title }) => {
      try {
        return ok(await copyForFriends(title));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "subscribe_calendar",
    {
      title: "Subscribe to the calendar",
      description: "Public CYP iCal, webcal, and Google Calendar subscribe links. Does not RSVP.",
      annotations: local,
    },
    async () => ok(calendarSubscription()),
  );

  server.registerTool(
    "visitor_guide",
    {
      title: "Visitor guide",
      description: "Out-of-town card: Shabbat, addresses, map links, and the age policy. Does not assume restaurants are open on Shabbat.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await visitorGuide());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "shabbat_status",
    {
      title: "Shabbat status",
      description: "Whether Shabbat has started, and minutes until candles or Havdalah.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await shabbatStatus());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "parsha_card",
    {
      title: "Parsha card",
      description: "This week's parsha name, short Hebcal summary, and verse citations. Not the full text.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await thisParsha());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "today_at_cyp",
    {
      title: "Today at CYP",
      description: "Standing class for a weekday, daily Zoom, and any public event dated today.",
      inputSchema: { weekday: z.enum(WEEKDAYS).optional() },
      annotations: readOnly,
    },
    async ({ weekday }) => {
      try {
        return ok(await todayAtCyp(weekday));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "before_you_go",
    {
      title: "Before you go",
      description: "One event: time, place, map links, fees, and the official register link. Does not RSVP.",
      inputSchema: { id: z.string().optional(), title: z.string().optional() },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await beforeYouGo(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "new_apartment",
    {
      title: "New apartment",
      description: "Closest listed shuls by street number, walk estimate to Shabbat, and the mezuzah program. Not a nusach recommendation.",
      inputSchema: { fromStreet: z.coerce.number().int().min(1).max(220) },
      annotations: local,
    },
    async ({ fromStreet }) => ok(newApartment(fromStreet)),
  );

  server.registerTool(
    "candles_ahead",
    {
      title: "Upcoming candle lightings",
      description: "The next few Friday candle lightings for the Upper East Side. Confirm the coming week on the CYP page.",
      inputSchema: { count: z.coerce.number().int().min(1).max(8).optional() },
      annotations: readOnly,
    },
    async ({ count }) => {
      try {
        return ok(await candlesAhead(count));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "weekend_plan",
    {
      title: "Weekend plan",
      description: "One Shabbat checklist: candles, leave-by, Friday events, Saturday schedule, and links. Does not RSVP or pay.",
      inputSchema: { fromStreet: z.coerce.number().int().min(1).max(220).optional() },
      annotations: readOnly,
    },
    async ({ fromStreet }) => {
      try {
        return ok(await weekendPlan(fromStreet));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "watchouts",
    {
      title: "Timing watchouts",
      description: "Flags public events that start after candle lighting, run into Shabbat, or sit on a fast. Not a ruling, and it does not RSVP.",
      inputSchema: { days: z.coerce.number().int().min(1).max(120).optional() },
      annotations: readOnly,
    },
    async ({ days }) => {
      try {
        return ok(await watchouts(days));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "shabbat_morning",
    {
      title: "Shabbat morning times",
      description: "Sof zman Shema compared with CYP's 10:00am services, plus earlier minyanim CYP lists. Not a ruling.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await shabbatMorning());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "reminder_links",
    {
      title: "Reminder links",
      description: "Google Calendar template links for leaving before candles and for a fast start. Nothing is saved until the user opens the link.",
      inputSchema: { fromStreet: z.coerce.number().int().min(1).max(220).optional() },
      annotations: readOnly,
    },
    async ({ fromStreet }) => {
      try {
        return ok(await reminderLinks(fromStreet));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "special_listings",
    {
      title: "Courses and trips",
      description: "Hebrew Reading Course and Pesach in Greece as listed on the public calendar. Does not book anything, and does not invent later class dates.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await specialListings());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "friday_arrival",
    {
      title: "Friday arrival",
      description: "Candles, leave-by, whether Friday's listing starts after candles, the register link, and a map. Does not RSVP.",
      inputSchema: { fromStreet: z.coerce.number().int().min(1).max(220).optional() },
      annotations: readOnly,
    },
    async ({ fromStreet }) => {
      try {
        return ok(await fridayArrival(fromStreet));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "what_it_costs",
    {
      title: "What it costs",
      description: "Fee tables from the next public event pages. Does not take payment.",
      inputSchema: { limit: z.coerce.number().int().min(1).max(6).optional() },
      annotations: readOnly,
    },
    async ({ limit }) => {
      try {
        return ok(await whatItCosts(limit));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "trip_shabbat",
    {
      title: "Pesach trip times",
      description: "Pesach in Greece as listed, plus Hebcal candle times for Katerini, not New York. Does not book or register.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await tripShabbat());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "freshness",
    {
      title: "Guide freshness",
      description: "Checks whether the live classes and Shabbat pages still contain the phrases copied into this server.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await freshness());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "limits",
    {
      title: "What this server will not do",
      description: "Hard stops: no RSVP, payment, booking, sending, matching, or halacha rulings. Returns the official link instead.",
      annotations: local,
    },
    async () => ok(limits()),
  );

  server.registerTool(
    "week_card",
    {
      title: "Week card",
      description: "One card: candles, today, the next 7 days, and Shabbat or fast flags. For fees, call what_it_costs.",
      annotations: readOnly,
    },
    async () => {
      try {
        return ok(await weekCard());
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "happening_soon",
    {
      title: "Happening soon",
      description: "Public CYP events starting or still going in the next several hours.",
      inputSchema: { hours: z.coerce.number().int().min(1).max(48).optional() },
      annotations: readOnly,
    },
    async ({ hours }) => {
      try {
        return ok(await happeningSoon(hours));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "pick",
    {
      title: "Pick an option",
      description: "Filter public events by tonight, weekend, Sunday, or weeknight. Price is unknown unless the listing says so.",
      inputSchema: {
        when: z.enum(["tonight", "weekend", "sunday", "weeknight", "any"]).optional(),
        budget: z.enum(["free", "paid", "any"]).optional(),
      },
      annotations: readOnly,
    },
    async (args) => {
      try {
        return ok(await pickOption(args));
      } catch (error) {
        return fail(error);
      }
    },
  );

  server.registerTool(
    "give_fit",
    {
      title: "Which gift fits",
      description: "Match a published club tier, membership, or kiddush link. Does not take payment.",
      inputSchema: {
        amount: z.coerce.number().positive().optional(),
        cadence: z.enum(["monthly", "annual", "once"]).optional(),
        intent: z.string().optional(),
      },
      annotations: local,
    },
    async (args) => ok(givingFit(args)),
  );

  server.registerTool(
    "which_group",
    {
      title: "Which group",
      description: "Official link for announcements, a class, or a Connect-page request. Does not join groups or match people.",
      inputSchema: { intent: z.string().min(2) },
      annotations: local,
    },
    async ({ intent }) => ok(groupFor(intent)),
  );

  server.registerTool(
    "shabbat_subscribe",
    {
      title: "Subscribe to candle lighting",
      description: "Hebcal iCal for Upper East Side candles and holidays. Not the CYP event calendar, and it does not RSVP.",
      annotations: local,
    },
    async () => ok(shabbatSubscribe()),
  );

  server.registerResource(
    "week-card",
    "cyp://week",
    { title: "This week", description: "Candles, today, and the next public events.", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(await weekCard(), null, 2) }],
    }),
  );

  server.registerResource(
    "friday-arrival",
    "cyp://friday/arrival",
    { title: "Friday arrival", description: "Candles, leave-by, and the Friday register link.", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(await fridayArrival(), null, 2) }],
    }),
  );

  server.registerResource(
    "this-shabbat",
    "cyp://shabbat/this-week",
    { title: "This Shabbat", description: "Candle lighting and the CYP Shabbat schedule.", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(await thisShabbat(), null, 2) }],
    }),
  );

  server.registerResource(
    "upcoming-events",
    "cyp://events/upcoming",
    { title: "Upcoming events", description: "Public CYP UES events.", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(await upcomingEvents({}), null, 2) }],
    }),
  );

  server.registerResource(
    "month-ahead",
    "cyp://calendar/ahead",
    { title: "Month ahead", description: "Holidays and public CYP events.", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(await monthAhead(45), null, 2) }],
    }),
  );

  server.registerResource(
    "newcomer-guide",
    "cyp://guide/newcomer",
    { title: "Newcomer guide", description: "How to start at CYP UES.", mimeType: "application/json" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(newcomerPath("new"), null, 2) }],
    }),
  );

  const prompt = (text: string) => ({
    messages: [{ role: "user" as const, content: { type: "text" as const, text } }],
  });

  server.registerPrompt(
    "plan_my_shabbat",
    { title: "Plan my Shabbat", description: "Shabbat times, CYP's schedule, and this weekend." },
    async () =>
      prompt(
        "Plan my Shabbat with Chabad Young Professionals UES. Use this_shabbat and upcoming_events. Include candle lighting, Friday night, Shabbat morning, and anything else this weekend. Link the official pages. Do not invent times. If Shabbat has started, only share times and locations.",
      ),
  );

  server.registerPrompt(
    "im_new",
    { title: "I'm new", description: "A first month at CYP UES." },
    async () =>
      prompt(
        "I'm new to Chabad Young Professionals UES. Use newcomer_path, this_shabbat, and upcoming_events. Give me a concrete first month. Remind me of the ages 21–38 policy without asking my age.",
      ),
  );

  server.registerPrompt(
    "one_weeknight",
    { title: "One weeknight", description: "Pick a standing class." },
    async () =>
      prompt("I have one free weeknight. Use classes and upcoming_events and suggest one fit. Link the official page."),
  );

  server.registerPrompt(
    "host_or_guest",
    { title: "Host or guest", description: "Shabbat Across the UES signup, not matching." },
    async () =>
      prompt(
        "I want to host or need a Shabbat meal through CYP Givers. Use shabbat_across_ues. Give the official form. Do not match me with anyone or ask for someone else's contact information.",
      ),
  );

  server.registerPrompt(
    "invite_a_friend",
    { title: "Invite a friend", description: "Draft a blurb. The user sends it." },
    async () =>
      prompt(
        "Help me invite a friend to CYP this week. Use copy_for_friends. Give me the text to copy. Do not send it, and do not ask for their phone number.",
      ),
  );

  server.registerPrompt(
    "leaving_the_office",
    { title: "Leaving the office", description: "When to leave for candles, plus a rough walk." },
    async () =>
      prompt(
        "I need to leave for Shabbat. Use leave_by. If I have not given a street number, ask only for that, then give candle lighting, a leave-by time, and map links. Do not give turn-by-turn directions.",
      ),
  );

  server.registerPrompt(
    "visitor",
    { title: "I'm visiting", description: "Out-of-town Shabbat on the Upper East Side." },
    async () =>
      prompt(
        "I'm visiting the Upper East Side. Use visitor_guide, this_shabbat, and kosher_nearby. Do not assume restaurants are open on Shabbat. Mention the ages 21–38 policy without asking my age.",
      ),
  );

  server.registerPrompt(
    "what_today",
    { title: "What today", description: "Standing class, Zoom, and anything dated today." },
    async () =>
      prompt(
        "What should I do today with CYP? Use today_at_cyp and shabbat_status. If it is Friday, also use leave_by. Do not invent a class.",
      ),
  );

  server.registerPrompt(
    "i_just_moved",
    { title: "I just moved", description: "Nearest listed shul, mezuzah, and Shabbat." },
    async () =>
      prompt(
        "I just moved to the Upper East Side. Ask only for my street number if you do not have it, then use new_apartment and this_shabbat. Closest shul is not a nusach recommendation. Point me at the mezuzah program instead of arranging one yourself.",
      ),
  );

  server.registerPrompt(
    "friday_at_three",
    { title: "Friday at three", description: "Leave-by, candles, and whether the listing starts after Shabbat." },
    async () =>
      prompt(
        "It is Friday and I need to leave. Use friday_arrival. If you do not know my street, ask only for that. If the event starts after candles, say arrive before candles. Do not RSVP.",
      ),
  );

  server.registerPrompt(
    "pesach_trip",
    { title: "Pesach trip", description: "Greece listing and local candle times. No booking." },
    async () =>
      prompt(
        "Tell me about Pesach in Greece. Use trip_shabbat. Those candle times are not New York times. Do not book, register, or ask for passport details.",
      ),
  );

  server.registerPrompt(
    "anything_to_watch",
    { title: "Anything to watch", description: "Events that collide with Shabbat or a fast." },
    async () =>
      prompt(
        "Is there anything I should know before this weekend at CYP? Use watchouts and shabbat_morning. If an event starts after candle lighting, say so. Do not RSVP, and do not turn a time comparison into a religious ruling.",
      ),
  );

  server.registerPrompt(
    "before_i_go",
    { title: "Before I go", description: "One event, map link, and the official RSVP." },
    async () =>
      prompt(
        "I'm about to leave for a CYP event. Use before_you_go. Give the time, place, map link, and official register link. Do not RSVP for me.",
      ),
  );

  server.registerPrompt(
    "friday_afternoon",
    { title: "Friday afternoon", description: "What to know before candle lighting." },
    async () =>
      prompt(
        "It is Friday afternoon. Use this_shabbat. Tell me candle lighting, where Friday night is, and whether I still have time to RSVP or pay. After candle lighting, do not suggest messages, payment, or RSVP.",
      ),
  );

  return server;
}
