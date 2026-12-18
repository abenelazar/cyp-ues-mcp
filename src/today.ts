export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const DAY_WORD: Record<Weekday, string> = {
  Sun: "sunday",
  Mon: "monday",
  Tue: "tuesday",
  Wed: "wednesday",
  Thu: "thursday",
  Fri: "friday",
  Sat: "saturday",
};

export type ClassLike = { name: string; when?: string; url: string };

export function classesOnDay<T extends ClassLike>(weekday: Weekday, classes: T[]): { today: T[]; daily: T[] } {
  const word = DAY_WORD[weekday];
  const whenOf = (item: ClassLike) => item.when ?? "";
  const daily = classes.filter((item) => /daily/i.test(whenOf(item)) || /^daily\b/i.test(item.name));
  const today = classes.filter((item) => whenOf(item).toLowerCase().includes(word));
  return { today, daily };
}

export function streetFromAddress(address: string): number | null {
  const match = address.match(/\b(\d{1,3})(?:st|nd|rd|th)\b/i);
  return match ? Number(match[1]) : null;
}

export type NearRow = { name: string; address: string; time: string; url?: string };

export function nearestByStreet(fromStreet: number, rows: NearRow[], limit = 3): (NearRow & { blocks: number })[] {
  return rows
    .flatMap((row) => {
      const street = streetFromAddress(row.address);
      if (street == null) return [];
      return [{ ...row, blocks: Math.abs(street - fromStreet) }];
    })
    .sort((a, b) => a.blocks - b.blocks || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export type Leyning = Record<string, unknown>;

export function parshaCard(item: {
  title?: string;
  hebrew?: string;
  memo?: string;
  link?: string;
  leyning?: Leyning;
} | null): {
  title: string;
  hebrew: string | null;
  summary: string | null;
  torah: string | null;
  haftarah: string | null;
  maftir: string | null;
  aliyot: { aliyah: string; verses: string }[];
  link: string;
  note: string;
} | null {
  if (!item?.title) return null;
  const leyning = item.leyning ?? {};
  const verse = (key: string) => (typeof leyning[key] === "string" ? (leyning[key] as string) : null);
  const aliyot = ["1", "2", "3", "4", "5", "6", "7"].flatMap((aliyah) => {
    const verses = verse(aliyah);
    return verses ? [{ aliyah, verses }] : [];
  });
  return {
    title: item.title,
    hebrew: item.hebrew ?? null,
    summary: item.memo ?? null,
    torah: verse("torah"),
    haftarah: verse("haftarah"),
    maftir: verse("maftir"),
    aliyot,
    link: item.link ?? "https://www.hebcal.com",
    note: "Verse citations only. Read the text in a chumash or on Hebcal. This is not a shiur.",
  };
}

export function shabbatPhase(during: boolean, minutesUntilCandles: number | null): "during" | "before" | "weekday" {
  if (during) return "during";
  if (minutesUntilCandles != null && minutesUntilCandles >= 0 && minutesUntilCandles <= 36 * 60) return "before";
  return "weekday";
}

export function weekendChecklist(duringShabbat: boolean): { do: string; url?: string; holdUntilAfterHavdalah?: boolean }[] {
  return [
    { do: "Confirm candle lighting on the CYP Shabbat page.", url: "https://www.chabadyp.org/shabbat" },
    {
      do: duringShabbat ? "Do not RSVP or pay until after Havdalah." : "RSVP on the event page if you are going Friday night.",
      url: "https://www.chabadyp.org/events",
      holdUntilAfterHavdalah: duringShabbat,
    },
    { do: "Submit a name for prayer, if you want, on the official form.", url: "https://rb.gy/ma6mcj", holdUntilAfterHavdalah: duringShabbat },
    { do: "Shabbat morning is at 163 E 67th: coffee lounge 9:00, services 10:00, Foundations minyan 11:30." },
    { do: "Kiddush sponsorship is optional.", url: "https://www.chabadyp.org/civicrm/contribute/transact?reset=1&id=7", holdUntilAfterHavdalah: duringShabbat },
  ];
}
