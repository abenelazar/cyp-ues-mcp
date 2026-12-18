# CYP UES MCP

Unofficial read-only [MCP](https://modelcontextprotocol.io) server for [Chabad Young Professionals UES](https://www.chabadyp.org/). A young professional can add it to Claude, ChatGPT, Cursor, or [pi](https://pi.dev) and ask things like “what time is candle lighting?” or “what is happening this weekend?”

It is not run by CYP, Chabad, or ChabadSuite. Times and prices can be wrong. Confirm them on the site before Shabbat, and before you give or sign up.

## What it will do

- Shabbat times for the Upper East Side, from [Hebcal](https://www.hebcal.com/) and the public Shabbat page
- Upcoming events from the public iCal feed
- Fees and official registration links for one event
- Standing classes, Zoom, Connect / WhatsApp links
- Minyanim and kosher restaurants as CYP lists them
- Donate, membership, club, kiddush, mezuzah, and Shabbat Across the UES links

## What it will not do

- RSVP, donate, or take a card
- Look up members, donors, hosts, or shidduch contacts
- Match people for meals
- Read WhatsApp, Zoom, or the staff CRM

CYP programming is for Jews ages 21–38. The server says so. It does not ask for your age.

## Install

You need Node 20 or newer.

```bash
cd cyp
npm install
npm run build
npm test
```

`npm run smoke` checks the live site and Hebcal once.

## Add it to pi

From this folder, after a build:

```bash
pi mcp add cyp-ues -- node "$(pwd)/dist/index.js"
```

Or start pi in this folder. `.pi/mcp.json` points at `dist/index.js`. Project MCP config is used only after you trust the project.

`npm run print-config` prints a config block with the absolute path, for Claude Desktop or Cursor.

Claude Desktop (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "cyp-ues": {
      "command": "node",
      "args": ["/absolute/path/to/cyp/dist/index.js"]
    }
  }
}
```

Optional local HTTP transport, bound to your machine only:

```bash
npm run start:http
```

That serves `http://127.0.0.1:8787/mcp`. Set `PORT` and `HOST` to change it. Do not expose it on a public interface unless you mean to; the data is public, but there is no auth.

## Tools

| Tool | Use |
|---|---|
| `this_shabbat` | Candles, Havdalah, parsha, Friday night, Shabbat morning |
| `upcoming_events` | Next few weeks from the public calendar |
| `event_details` | One event, including fees and the register link |
| `weekly_briefing` | Shabbat plus the next 7 days |
| `classes` | Standing classes and Zoom |
| `get_connected` | Email, WhatsApp, office, social |
| `newcomer_path` | A first-month path from published programs |
| `minyanim` | Shuls on the Jewish UES page |
| `kosher_nearby` | Restaurants on that page |
| `ways_to_give` | Donate, campaign, membership, clubs, sponsorships |
| `mezuzah` | Purchase, sponsor, check |
| `shabbat_across_ues` | Host or guest form. No matching |
| `add_to_calendar` | Google Calendar and iCal links |
| `search_cyp` | Search the standing guide |
| `jewish_calendar` | Hebrew date, zmanim, upcoming Shabbat and holidays |
| `month_ahead` | Hebcal and CYP events, kept as separate lists |
| `holiday_prep` | Next fast or holiday, plus a matching public event if any |
| `next_minyan` | Next time on the published UES list |
| `leave_by` | Candles minus a buffer, and a rough walk if you give a street number |
| `directions` | Google and Apple Maps links |
| `copy_for_friends` | A blurb to copy. It does not send |
| `subscribe_calendar` | Public iCal / webcal / Google subscribe links |
| `visitor_guide` | Out-of-town Shabbat card |
| `shabbat_status` | In Shabbat or not, and minutes until candles or Havdalah |
| `parsha_card` | Name, summary, and verse citations. Not the full text |
| `today_at_cyp` | Standing class, daily Zoom, and today's public events |
| `before_you_go` | One event with map and register links. Does not RSVP |
| `new_apartment` | Closest listed shuls by street, plus mezuzah links |
| `candles_ahead` | The next few Friday candle lightings |
| `weekend_plan` | One Shabbat checklist |
| `watchouts` | Events that start after candles or sit on a fast |
| `shabbat_morning` | Sof zman Shema next to the 10:00am service listing |
| `reminder_links` | Calendar-template links. Nothing is saved until you open one |
| `special_listings` | Hebrew reading course and Pesach in Greece, as listed |
| `friday_arrival` | Candles, leave-by, and the Friday register link |
| `what_it_costs` | Fee tables from the next event pages |
| `trip_shabbat` | Greece listing plus Katerini candle times, not New York |
| `freshness` | Whether the copied class and Shabbat phrases are still on the site |
| `limits` | What this server will not do |
| `week_card` | One card for candles, today, and the next 7 days |
| `happening_soon` | Public events in the next several hours |
| `pick` | Tonight, weekend, Sunday, or weeknight |
| `give_fit` | Match a published club tier. Does not take payment |
| `which_group` | Official group link. Does not join or match |
| `shabbat_subscribe` | Hebcal candle-lighting calendar, separate from CYP events |

Prompts: `plan_my_shabbat`, `im_new`, `one_weeknight`, `host_or_guest`, `friday_afternoon`, `invite_a_friend`, `leaving_the_office`, `visitor`, `what_today`, `i_just_moved`, `before_i_go`, `anything_to_watch`.

Resources: `cyp://shabbat/this-week`, `cyp://events/upcoming`, `cyp://guide/newcomer`, `cyp://calendar/ahead`.

## Freshness

Event and Shabbat tools cache public pages for 15 minutes. Standing pages (classes, clubs, minyanim, restaurants) are copied into `src/content.ts` as of 2026-12-17. When those pages change, update that file. The budget page had no figures on that date, so the tool only links to it.

Friday night on the standing Shabbat page is 163 E 67th Street, and the time varies. A specific event may say Park East, 164 E 68th Street. The server returns both and tells you to use the event page for this week.
