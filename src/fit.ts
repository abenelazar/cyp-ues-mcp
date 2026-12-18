import { CONNECT, GIVING, MEZUZAH, SITE } from "./content.js";
import type { Weekday } from "./today.js";

export function priceHint(text: string): "free" | "paid" | "unknown" {
  const paid = /\$[1-9]/.test(text);
  const free = /\$0(?:\.00)?\b|\bfree\b/i.test(text);
  if (paid) return "paid";
  if (free) return "free";
  return "unknown";
}

export function weekdayFromKey(startKey: string): Weekday {
  const year = Number(startKey.slice(0, 4));
  const month = Number(startKey.slice(4, 6));
  const day = Number(startKey.slice(6, 8));
  const noon = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" }).format(noon) as Weekday;
}

export function weekendBounds(isoDate: string, weekday: Weekday): { startKey: string; endKey: string } {
  const [year, month, day] = isoDate.split("-").map(Number);
  const base = Date.UTC(year, month - 1, day);
  const index = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const startOffset = index === 0 ? 0 : 5 - index;
  const endOffset = index === 0 ? 0 : 7 - index;
  const key = (offset: number, end: boolean) => {
    const date = new Date(base + offset * 86_400_000);
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    return `${y}${m}${d}${end ? "235959" : "000000"}`;
  };
  return { startKey: key(startOffset, false), endKey: key(endOffset, true) };
}

export function matchesWhen(weekday: Weekday, when: "weekend" | "sunday" | "weeknight" | "any"): boolean {
  if (when === "any") return true;
  if (when === "sunday") return weekday === "Sun";
  if (when === "weekend") return weekday === "Fri" || weekday === "Sat" || weekday === "Sun";
  return weekday === "Mon" || weekday === "Tue" || weekday === "Wed" || weekday === "Thu";
}

export function giveFit(input: { amount?: number; cadence?: "monthly" | "annual" | "once"; intent?: string }): {
  match: string | null;
  url: string;
  note: string;
} {
  const intent = (input.intent ?? "").toLowerCase();
  if (/kiddush/.test(intent)) {
    return { match: "Kiddush sponsor", url: GIVING.kiddushSponsor, note: "Use the official form. This server does not take payment." };
  }
  if (/mezuzah/.test(intent)) {
    return { match: "Mezuzah program", url: MEZUZAH.sponsor, note: "Sponsor on the official form, or purchase at the mezuzah page." };
  }
  if (/member|high holiday/.test(intent)) {
    return { match: "Membership", url: GIVING.membership.url, note: "Published tiers start at $1,500. Sign up on the membership page." };
  }
  const amount = input.amount;
  if (input.cadence === "monthly" && amount && [54, 108, 162, 216].includes(amount)) {
    return { match: "Sustainers Club (Club54)", url: `${SITE}/club54`, note: "That is a published monthly tier. Join on the club page." };
  }
  if (input.cadence === "monthly" && amount && [100, 200, 300, 400].includes(amount)) {
    return { match: "Alumni Club", url: `${SITE}/alumni-club`, note: "That is a published monthly tier." };
  }
  if (amount && amount >= 6000 && amount <= 18000) {
    return { match: "Investors Club", url: `${SITE}/investors`, note: "Published annual range is $6,000–$18,000." };
  }
  if (amount) {
    return {
      match: null,
      url: GIVING.donate,
      note: "That amount is not a published club tier. Use the donate page, or see the clubs index.",
    };
  }
  return { match: null, url: GIVING.clubsIndex, note: "Pick a published tier. This server does not take payment." };
}

export function whichGroup(intent: string): { group: string; url: string; note: string } {
  const text = intent.toLowerCase();
  if (/shidduch|match me|set me up|dating/.test(text)) {
    return {
      group: "Shiduch Chat",
      url: CONNECT.source,
      note: "Request access on the Connect page. This server does not match anyone or share contacts.",
    };
  }
  if (/halach|is it ok|is it kosher|ruling/.test(text)) {
    return {
      group: "Halacha Q&A",
      url: CONNECT.source,
      note: "This server does not answer halacha. The Connect page lists the official group.",
    };
  }
  if (/couple|engaged|married/.test(text)) {
    return { group: "Couples Chat", url: CONNECT.source, note: "No public invite is listed. Request it on the Connect page." };
  }
  if (/women/.test(text)) {
    return {
      group: "CYP UES Women",
      url: CONNECT.source,
      note: "The Monday class has its own WhatsApp on the classes page. The broader women's group is requested on Connect.",
    };
  }
  if (/chumash/.test(text)) {
    return { group: "Daily Chumash", url: "https://chat.whatsapp.com/L6WvQSvrnow9WF1t5lwfSv", note: "Published class link. Zoom is 718-801-2124." };
  }
  if (/tanya/.test(text)) {
    return { group: "Daily Tanya", url: "https://chat.whatsapp.com/BlQ95TiOcLY9qFkK23sBhp", note: "Published class link. Zoom is 718-801-2124." };
  }
  if (/alumni/.test(text)) {
    return { group: "CYP Alumni", url: CONNECT.source, note: "Request access on the Connect page." };
  }
  return {
    group: "Announcements",
    url: CONNECT.mainWhatsapp,
    note: "This is the published main group link. Other groups are requested on the Connect page.",
  };
}

export function candleSubscribeUrl(lat = "40.7736", lon = "-73.9566"): { ical: string; webcal: string; note: string } {
  const ical = `https://www.hebcal.com/hebcal?v=1&cfg=ics&maj=on&min=on&ss=on&c=on&M=on&geo=pos&latitude=${lat}&longitude=${lon}&tzid=America/New_York`;
  return {
    ical,
    webcal: ical.replace(/^https:/, "webcal:"),
    note: "Hebcal candle lighting and holidays for the Upper East Side. This is not the CYP event calendar, and subscribing does not RSVP you.",
  };
}
