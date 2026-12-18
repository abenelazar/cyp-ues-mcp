import { formatIcalStamp, icalKey } from "./time.js";

export type CypEvent = {
  id: string | null;
  uid: string | null;
  title: string;
  start: string;
  end: string | null;
  startKey: string;
  endKey: string;
  startStamp: string;
  endStamp: string | null;
  location: string | null;
  description: string | null;
  url: string | null;
  categories: string[];
};

function unfold(ics: string): string {
  return ics.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
}

function unescapeText(value: string): string {
  return value
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .replace(/\s+/g, " ")
    .trim();
}

function eventId(uid: string | null, url: string | null): string | null {
  const fromUid = uid?.match(/EventID_(\d+)/i)?.[1];
  if (fromUid) return fromUid;
  const fromUrl = url?.match(/[?&]id=(\d+)/i)?.[1];
  return fromUrl ?? null;
}

function field(block: string, name: string): string | null {
  const match = block.match(new RegExp(`^${name}(?:;[^:]*)?:(.*)$`, "im"));
  return match ? match[1].trim() : null;
}

export function parseIcal(ics: string): CypEvent[] {
  const text = unfold(ics);
  const blocks = text.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g) ?? [];
  const events: CypEvent[] = [];
  for (const block of blocks) {
    const summary = field(block, "SUMMARY");
    const startRaw = field(block, "DTSTART");
    if (!summary || !startRaw) continue;
    const endRaw = field(block, "DTEND");
    const startKey = icalKey(startRaw);
    if (!startKey) continue;
    const endKey = endRaw ? icalKey(endRaw, true) : startKey.slice(0, 8) + "235959";
    const uid = field(block, "UID");
    const url = field(block, "URL");
    const location = field(block, "LOCATION");
    const description = field(block, "DESCRIPTION");
    const categories = (field(block, "CATEGORIES") ?? "")
      .split(",")
      .map((item) => unescapeText(item))
      .filter(Boolean);
    events.push({
      id: eventId(uid, url),
      uid,
      title: unescapeText(summary),
      start: formatIcalStamp(startRaw),
      end: endRaw ? formatIcalStamp(endRaw) : null,
      startKey,
      endKey: endKey ?? startKey,
      startStamp: startRaw,
      endStamp: endRaw,
      location: location ? unescapeText(location) : null,
      description: description ? unescapeText(description) : null,
      url: url ? unescapeText(url) : null,
      categories,
    });
  }
  return events.sort((a, b) => a.startKey.localeCompare(b.startKey));
}

export function filterEvents(
  events: CypEvent[],
  options: { nowKey: string; untilKey: string; query?: string; limit?: number },
): CypEvent[] {
  const query = options.query?.trim().toLowerCase();
  const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
  const matched = events.filter((event) => {
    if (event.endKey < options.nowKey) return false;
    if (event.startKey > options.untilKey) return false;
    if (tokens.length === 0) return true;
    const haystack = [event.title, event.location, event.description, event.categories.join(" ")]
      .filter(Boolean)
      .join("\n")
      .toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
  return matched.slice(0, options.limit ?? 15);
}

export function findEvent(events: CypEvent[], query: { id?: string; title?: string; url?: string }): CypEvent | null {
  if (query.id) {
    const byId = events.find((event) => event.id === query.id);
    if (byId) return byId;
  }
  if (query.url) {
    const byUrl = events.find((event) => event.url === query.url || event.url?.includes(query.url!));
    if (byUrl) return byUrl;
  }
  if (query.title) {
    const needle = query.title.trim().toLowerCase();
    return (
      events.find((event) => event.title.toLowerCase() === needle) ??
      events.find((event) => event.title.toLowerCase().includes(needle)) ??
      null
    );
  }
  return null;
}
