import { dateToNyKey, nyParts } from "./time.js";

export type MinyanRow = { name: string; address: string; time: string; url?: string };

export type Clock = { hour: number; minute: number; label: string };

export function extractClocks(text: string): Clock[] {
  const clocks: Clock[] = [];
  const pattern = /(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)/gi;
  for (const match of text.matchAll(pattern)) {
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const meridiem = match[3].toLowerCase();
    if (meridiem.startsWith("p") && hour < 12) hour += 12;
    if (meridiem.startsWith("a") && hour === 12) hour = 0;
    if (hour > 23 || minute > 59) continue;
    clocks.push({ hour, minute, label: match[0].replace(/\s+/g, " ") });
  }
  return clocks;
}

function atKey(day: { year: string; month: string; day: string }, clock: Clock): string {
  return `${day.year}${day.month}${day.day}${String(clock.hour).padStart(2, "0")}${String(clock.minute).padStart(2, "0")}00`;
}

function addDay(parts: ReturnType<typeof nyParts>): { year: string; month: string; day: string } {
  const utc = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + 1));
  return {
    year: String(utc.getUTCFullYear()).padStart(4, "0"),
    month: String(utc.getUTCMonth() + 1).padStart(2, "0"),
    day: String(utc.getUTCDate()).padStart(2, "0"),
  };
}

export type MinyanCandidate = {
  name: string;
  address: string;
  time: string;
  when: "today" | "tomorrow";
  url?: string;
};

export function nextMinyan(options: {
  now?: Date;
  weekdayShacharit: MinyanRow[];
  weekdayMinchaMaariv: MinyanRow[];
  shabbatShacharit: MinyanRow[];
  candleAt?: string | null;
}): { upcoming: MinyanCandidate[]; note: string } {
  const now = options.now ?? new Date();
  const parts = nyParts(now);
  const nowKey = dateToNyKey(now);
  const tomorrow = addDay(parts);
  const candleKey = options.candleAt ? dateToNyKey(new Date(options.candleAt)) : null;
  const isFriday = parts.weekday === "Fri";
  const isSaturday = parts.weekday === "Sat";

  const collect = (
    rows: MinyanRow[],
    day: { year: string; month: string; day: string },
    when: "today" | "tomorrow",
    earliestKey: string,
  ): MinyanCandidate[] => {
    const found: (MinyanCandidate & { key: string })[] = [];
    for (const row of rows) {
      for (const clock of extractClocks(row.time)) {
        const key = atKey(day, clock);
        if (key <= earliestKey) continue;
        if (isFriday && when === "today" && candleKey && key >= candleKey) continue;
        found.push({
          key,
          name: row.name,
          address: row.address,
          time: clock.label,
          when,
          url: row.url,
        });
      }
    }
    return found.sort((a, b) => a.key.localeCompare(b.key)).map(({ key: _key, ...row }) => row);
  };

  if (isSaturday) {
    const upcoming = collect(options.shabbatShacharit, parts, "today", nowKey).slice(0, 4);
    return {
      upcoming,
      note: upcoming.length
        ? "Shabbat morning times are as CYP published them. Confirm with the shul. Shabbat afternoon mincha is not on that page."
        : "Today's published Shabbat morning times have passed. Shabbat mincha is not on the CYP page, so check the shul. Do not use a weekday Maariv time until after Havdalah.",
    };
  }

  const todayRows = [...options.weekdayShacharit, ...options.weekdayMinchaMaariv];
  const upcomingToday = collect(todayRows, parts, "today", nowKey);
  if (upcomingToday.length) {
    return {
      upcoming: upcomingToday.slice(0, 4),
      note: isFriday
        ? "Friday times after candle lighting are omitted. Confirm the shul, and be at candles on time."
        : "Times are as CYP published them. Confirm with the shul before you go.",
    };
  }

  const morning = collect(isFriday ? options.shabbatShacharit : options.weekdayShacharit, tomorrow, "tomorrow", "00000000");
  return {
    upcoming: morning.slice(0, 3),
    note: isFriday
      ? "No published weekday minyan is still before candle lighting. Next listed services are Shabbat morning. Use this_shabbat for candles."
      : "Today's published minyanim have passed. These are tomorrow morning, as listed by CYP.",
  };
}
