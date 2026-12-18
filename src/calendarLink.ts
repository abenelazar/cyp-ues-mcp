import { TZ } from "./time.js";

export function googleCalendarUrl(input: {
  title: string;
  startStamp: string;
  endStamp?: string | null;
  location?: string | null;
  details?: string | null;
}): string {
  const start = input.startStamp.replace(/Z$/, "");
  let end = input.endStamp?.replace(/Z$/, "") ?? "";
  if (!end) {
    if (start.includes("T")) {
      const hour = Number(start.slice(9, 11));
      end = `${start.slice(0, 9)}${String(Math.min(hour + 2, 23)).padStart(2, "0")}${start.slice(11)}`;
    } else {
      end = start;
    }
  }
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${start}/${end}`,
    ctz: TZ,
  });
  if (input.location) params.set("location", input.location);
  if (input.details) params.set("details", input.details.slice(0, 800));
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function eventIcalUrl(baseUrl: string, id: string): string {
  return `${baseUrl}/civicrm/event/ical?reset=1&id=${encodeURIComponent(id)}`;
}
