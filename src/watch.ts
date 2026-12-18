import { dateToNyKey } from "./time.js";

export type CalendarItem = { title: string; date: string; category: string; memo?: string | null };

export type Window = {
  kind: "shabbat" | "fast";
  label: string;
  startKey: string;
  endKey: string;
};

export type EventSpan = {
  id: string | null;
  title: string;
  startKey: string;
  endKey: string;
  url: string | null;
};

export type TimingFlag = {
  kind: "during_shabbat" | "into_shabbat" | "spans_shabbat" | "during_fast" | "just_after_fast";
  title: string;
  detail: string;
};

function keyFromIso(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return dateToNyKey(date);
}

export function pairWindows(items: CalendarItem[]): Window[] {
  const windows: Window[] = [];
  const candles = items.filter((item) => item.category === "candles");
  const havdalah = items.filter((item) => item.category === "havdalah");
  for (const candle of candles) {
    const startKey = keyFromIso(candle.date);
    const end = havdalah.find((item) => item.date > candle.date);
    const endKey = end ? keyFromIso(end.date) : null;
    if (!startKey || !endKey) continue;
    windows.push({ kind: "shabbat", label: candle.memo ?? candle.title, startKey, endKey });
  }
  const fastStarts = items.filter((item) => /fast begins/i.test(item.title));
  for (const start of fastStarts) {
    const startKey = keyFromIso(start.date);
    const end = items.find((item) => /fast ends/i.test(item.title) && item.date > start.date && item.memo === start.memo);
    const endKey = end ? keyFromIso(end.date) : null;
    if (!startKey || !endKey) continue;
    windows.push({ kind: "fast", label: start.memo ?? "Fast", startKey, endKey });
  }
  return windows;
}

function longEvent(event: EventSpan): boolean {
  return event.endKey.slice(0, 8) !== event.startKey.slice(0, 8) && event.endKey > addHoursKey(event.startKey, 18);
}

function addHoursKey(key: string, hours: number): string {
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(4, 6));
  const day = Number(key.slice(6, 8));
  const hour = Number(key.slice(8, 10));
  const minute = Number(key.slice(10, 12));
  const utc = new Date(Date.UTC(year, month - 1, day, hour + hours, minute, 0));
  const y = String(utc.getUTCFullYear()).padStart(4, "0");
  const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utc.getUTCDate()).padStart(2, "0");
  const h = String(utc.getUTCHours()).padStart(2, "0");
  const min = String(utc.getUTCMinutes()).padStart(2, "0");
  return `${y}${m}${d}${h}${min}00`;
}

export function flagEvent(event: EventSpan, windows: Window[]): TimingFlag[] {
  const flags: TimingFlag[] = [];
  for (const window of windows) {
    const overlaps = event.startKey < window.endKey && event.endKey > window.startKey;
    if (!overlaps) continue;
    if (window.kind === "shabbat" && longEvent(event)) {
      flags.push({
        kind: "spans_shabbat",
        title: event.title,
        detail: `This listing covers ${window.label}. It is not a candle-lighting time. Confirm the official page.`,
      });
      continue;
    }
    if (window.kind === "shabbat" && event.startKey >= window.startKey) {
      flags.push({
        kind: "during_shabbat",
        title: event.title,
        detail: "The listed start is after candle lighting. Arrive before candles. Do not RSVP or pay once Shabbat has started.",
      });
      continue;
    }
    if (window.kind === "shabbat") {
      flags.push({
        kind: "into_shabbat",
        title: event.title,
        detail: "This runs into Shabbat. Plan to be done with travel, payment, and messages before candle lighting.",
      });
      continue;
    }
    if (event.startKey < window.endKey && event.endKey > window.startKey && event.startKey < window.endKey) {
      if (event.startKey >= window.startKey && event.startKey < window.endKey) {
        flags.push({
          kind: "during_fast",
          title: event.title,
          detail: `This overlaps the ${window.label} fast. Do not treat it as a meal during the fast. People who should not fast should ask a rabbi.`,
        });
      }
    }
  }
  for (const window of windows.filter((item) => item.kind === "fast")) {
    if (event.startKey >= window.endKey && event.startKey <= addHoursKey(window.endKey, 2)) {
      flags.push({
        kind: "just_after_fast",
        title: event.title,
        detail: `Listed after the ${window.label} fast ends. Confirm the fast end before you eat.`,
      });
    }
  }
  return flags;
}

export function compareToShema(input: {
  shemaGra: string | null;
  shemaTanya: string | null;
  servicesAtMinutes: number;
}): { servicesAfterGra: boolean | null; servicesAfterTanya: boolean | null; note: string } {
  const servicesAfter = (iso: string | null) => {
    if (!iso) return null;
    const key = dateToNyKey(new Date(iso));
    const minutes = Number(key.slice(8, 10)) * 60 + Number(key.slice(10, 12));
    return input.servicesAtMinutes > minutes;
  };
  const servicesAfterGra = servicesAfter(input.shemaGra);
  const servicesAfterTanya = servicesAfter(input.shemaTanya);
  return {
    servicesAfterGra,
    servicesAfterTanya,
    note: "Time comparison only, not a ruling. If Shema timing matters to you, earlier minyanim are on the Jewish UES page.",
  };
}
