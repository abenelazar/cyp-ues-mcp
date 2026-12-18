export const TZ = "America/New_York";

export type NyParts = {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  second: string;
  weekday: string;
  key: string;
  isoDate: string;
};

export function nyParts(date = new Date()): NyParts {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });
  const bag: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }
  const key = `${bag.year}${bag.month}${bag.day}${bag.hour}${bag.minute}${bag.second}`;
  return {
    year: bag.year,
    month: bag.month,
    day: bag.day,
    hour: bag.hour,
    minute: bag.minute,
    second: bag.second,
    weekday: bag.weekday,
    key,
    isoDate: `${bag.year}-${bag.month}-${bag.day}`,
  };
}

export function nyNowKey(date = new Date()): string {
  return nyParts(date).key;
}

/** Compact iCal local stamp: 20261218T163000 or 20261218. */
export function icalKey(value: string, endOfDay = false): string | null {
  const match = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2}))?/);
  if (!match) return null;
  const [, year, month, day, hour, minute, second] = match;
  if (!hour) {
    return endOfDay ? `${year}${month}${day}235959` : `${year}${month}${day}000000`;
  }
  return `${year}${month}${day}${hour}${minute}${second}`;
}

export function formatIcalStamp(value: string): string {
  const match = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
  if (!match) return value;
  const [, year, month, day, hour, minute] = match;
  const utc = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour ?? 12), Number(minute ?? 0)));
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    ...(hour ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(utc);
  return hour ? `${formatted} ET` : formatted;
}

export function dateToNyKey(date: Date): string {
  return nyParts(date).key;
}

export function addDaysToKey(key: string, days: number): string {
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(4, 6));
  const day = Number(key.slice(6, 8));
  const utc = new Date(Date.UTC(year, month - 1, day + days, 23, 59, 59));
  const y = utc.getUTCFullYear().toString().padStart(4, "0");
  const m = (utc.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = utc.getUTCDate().toString().padStart(2, "0");
  return `${y}${m}${d}235959`;
}

export function isDuringShabbat(nowKey: string, candleIso: string | null, havdalahIso: string | null): boolean {
  if (!candleIso || !havdalahIso) return false;
  const start = dateToNyKey(new Date(candleIso));
  const end = dateToNyKey(new Date(havdalahIso));
  return nowKey >= start && nowKey < end;
}

export function clockLabel(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "").replace(/\./g, "");
}

export function formatNy(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function minutesUntil(iso: string, now = new Date()): number {
  return Math.round((new Date(iso).getTime() - now.getTime()) / 60_000);
}

export function addHoursToKey(key: string, hours: number): string {
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(4, 6));
  const day = Number(key.slice(6, 8));
  const hour = Number(key.slice(8, 10));
  const minute = Number(key.slice(10, 12));
  const utc = new Date(Date.UTC(year, month - 1, day, hour + hours, minute, 0));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${utc.getUTCFullYear()}${pad(utc.getUTCMonth() + 1)}${pad(utc.getUTCDate())}${pad(utc.getUTCHours())}${pad(utc.getUTCMinutes())}00`;
}

export function nyIcalStamp(date: Date): string {
  const parts = nyParts(date);
  return `${parts.year}${parts.month}${parts.day}T${parts.hour}${parts.minute}${parts.second}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  const y = utc.getUTCFullYear().toString().padStart(4, "0");
  const m = (utc.getUTCMonth() + 1).toString().padStart(2, "0");
  const d = utc.getUTCDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}
