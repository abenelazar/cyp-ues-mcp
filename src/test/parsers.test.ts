import assert from "node:assert/strict";
import test from "node:test";
import { googleCalendarUrl } from "../calendarLink.js";
import { newcomerPath, searchGuide } from "../content.js";
import { parseEventPage, parseShabbatPage } from "../html.js";
import { filterEvents, parseIcal } from "../ical.js";
import { clockLabel, isDuringShabbat } from "../time.js";

const ICS = `BEGIN:VCALENDAR
BEGIN:VEVENT
UID:CiviCRM_EventID_1352_abc@www.chabadyp.org
SUMMARY:Holy Hour Happy Hour
DTSTART;TZID=America/New_York:20261218T163000
DTEND;TZID=America/New_York:20261218T203000
LOCATION:Park East\\n 164 E 68th Street\\n New York\\, NY
URL:https://www.chabadyp.org/civicrm/event/info?reset=1&id=1352
DESCRIPTION:Click here to register ( https://cype.dgtys.app/holy-hour)
END:VEVENT
BEGIN:VEVENT
UID:CiviCRM_EventID_9_abc@www.chabadyp.org
SUMMARY:Old event
DTSTART;TZID=America/New_York:20200101T100000
DTEND;TZID=America/New_York:20200101T120000
END:VEVENT
END:VCALENDAR`;

test("parses folded-style iCal fields and skips past events", () => {
  const events = parseIcal(ICS);
  assert.equal(events.length, 2);
  assert.equal(events[1].id, "1352");
  assert.equal(events[1].location, "Park East 164 E 68th Street New York, NY");
  const upcoming = filterEvents(events, { nowKey: "20261217000000", untilKey: "20261231235959" });
  assert.equal(upcoming.length, 1);
  assert.equal(upcoming[0].title, "Holy Hour Happy Hour");
});

test("event page keeps fees and drops host names", () => {
  const html = `<title>Holy Hour | CYP</title>
    <nav>Events Calendar</nav>
    <div class="crm-section event_description-section summary"><p>Friday night. <a href="https://cype.dgtys.app/holy-hour">Register</a></p></div>
    <div class="crm-section event_date_time-section"><div class="label">When</div><div class="content">Friday 4:30 PM</div></div>
    <span class="street-address">Park East</span><span class="extended-address">164 E 68th Street</span>
    <span class="locality">New York</span><span class="region">NY</span>
    <table>
      <tr><td>Standard</td><td>$36.00</td></tr>
      <tr><td>Host</td></tr>
      <tr><td>Jane Doe</td><td></td></tr>
    </table>
    <a href="https://www.chabadyp.org/civicrm/event/ical?reset=1&amp;id=1352">iCal</a>`;
  const page = parseEventPage(html);
  assert.deepEqual(page.fees, [{ label: "Standard", amount: "$36.00" }]);
  assert.equal(page.registerUrls[0], "https://cype.dgtys.app/holy-hour");
  assert.equal(page.location, "Park East, 164 E 68th Street, New York, NY");
  assert.equal(page.when, "Friday 4:30 PM");
  assert.equal(JSON.stringify(page).includes("Jane Doe"), false);
  assert.match(page.description ?? "", /Friday night/);
  assert.equal((page.description ?? "").includes("Events Calendar"), false);
});

test("shabbat page times and disagreement clock labels", () => {
  const times = parseShabbatPage("Parashat Vayigash\n\n Light candles\n\n Friday evening at 4:12 pm\n\n Shabbat ends\n\n Saturday evening at 5:16 pm");
  assert.equal(times.parsha, "Vayigash");
  assert.equal(clockLabel(times.candles ?? ""), "4:12pm");
  assert.equal(isDuringShabbat("20261218170000", "2026-12-18T16:12:00-05:00", "2026-12-19T17:16:00-05:00"), true);
  assert.equal(isDuringShabbat("20261218150000", "2026-12-18T16:12:00-05:00", "2026-12-19T17:16:00-05:00"), false);
});

test("guide search and newcomer path stay on official links", () => {
  const hits = searchGuide("kosher pizza");
  assert.ok(hits.some((hit) => hit.title.includes("Saba")));
  const path = newcomerPath("I cannot read Hebrew");
  assert.ok(path.steps.some((step) => step.url.includes("chabadyp.org")));
  assert.equal(JSON.stringify(path).includes("shidduch"), false);
});

test("google calendar link keeps the New York zone", () => {
  const url = googleCalendarUrl({
    title: "Holy Hour",
    startStamp: "20261218T163000",
    endStamp: "20261218T203000",
    location: "164 E 68th Street",
  });
  assert.match(url, /ctz=America%2FNew_York/);
  assert.match(url, /20261218T163000%2F20261218T203000/);
});
