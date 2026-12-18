export function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function attr(html: string, className: string): string | null {
  const match = html.match(new RegExp(`class="${className}"[^>]*>([^<]+)`, "i"));
  return match ? htmlToText(match[1]) : null;
}

function sectionContent(html: string, sectionClass: string): string | null {
  const match = html.match(
    new RegExp(`class="crm-section ${sectionClass}[\\s\\S]*?<div class="content">([\\s\\S]*?)</div>`, "i"),
  );
  return match ? htmlToText(match[1]) : null;
}

export type EventFee = { label: string; amount: string };

export type ParsedEventPage = {
  title: string | null;
  when: string | null;
  location: string | null;
  description: string | null;
  fees: EventFee[];
  registerUrls: string[];
  icalUrl: string | null;
  googleCalendarUrl: string | null;
};

const REGISTER_HOSTS = ["dgtys.app", "docs.google.com/forms", "forms.gle", "civicrm/event/register"];

export function parseEventPage(html: string): ParsedEventPage {
  const title = html.match(/<title>([^|<]+)/i)?.[1]?.trim() ?? null;
  const when = sectionContent(html, "event_date_time-section");
  const street = attr(html, "street-address");
  const extended = attr(html, "extended-address");
  const locality = attr(html, "locality");
  const region = attr(html, "region");
  const city = [locality, region].filter(Boolean).join(", ");
  const location = [street, extended, city].filter(Boolean).join(", ") || null;

  const descriptionMatch = html.match(/class="crm-section event_description-section[\s\S]*?>([\s\S]*?)<\/div>/i);
  const description = descriptionMatch ? htmlToText(descriptionMatch[1]).slice(0, 1500) : null;

  const fees: EventFee[] = [];
  const rows = html.match(/<tr[\s\S]*?<\/tr>/gi) ?? [];
  for (const row of rows) {
    const label = htmlToText(row.match(/<td[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? "");
    if (/^host$/i.test(label)) break;
    const amount = row.match(/\$[\d,]+(?:\.\d{2})?/)?.[0];
    if (!label || !amount || label === amount) continue;
    fees.push({ label, amount });
  }

  const hrefs = [...html.matchAll(/href="([^"]+)"/gi)].map((match) =>
    match[1].replace(/&amp;/g, "&").replace(/%3F/gi, "?").replace(/%3D/gi, "=").replace(/%26/gi, "&"),
  );
  const registerUrls = [...new Set(hrefs.filter((href) => REGISTER_HOSTS.some((host) => href.includes(host))))];
  const icalUrl = hrefs.find((href) => href.includes("/civicrm/event/ical") && !href.includes("gCalendar=1")) ?? null;
  const googleCalendarUrl = hrefs.find((href) => href.includes("gCalendar=1")) ?? null;

  return { title, when, location, description, fees, registerUrls, icalUrl, googleCalendarUrl };
}

export type ShabbatPageTimes = {
  parsha: string | null;
  candles: string | null;
  havdalah: string | null;
};

export function parseShabbatPage(html: string): ShabbatPageTimes {
  const text = htmlToText(html);
  const parsha = text.match(/Parashat\s+(.+?)(?:\s+Light candles|\s+Shabbat ends|$)/i)?.[1]?.trim() ?? null;
  const candles = text.match(/Light candles\s+Friday evening at\s+([0-9]{1,2}:[0-9]{2}\s*[ap]\.?m\.?)/i)?.[1] ?? null;
  const havdalah = text.match(/Shabbat ends\s+Saturday evening at\s+([0-9]{1,2}:[0-9]{2}\s*[ap]\.?m\.?)/i)?.[1] ?? null;
  return { parsha, candles, havdalah };
}
