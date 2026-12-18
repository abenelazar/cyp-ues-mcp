export type FriendEvent = {
  title: string;
  start?: string | null;
  location?: string | null;
  url?: string | null;
};

export function friendText(input: {
  parsha: string | null;
  candles: string | null;
  havdalah: string | null;
  fridayPlace: string;
  event: FriendEvent | null;
  duringShabbat: boolean;
}): { text: string; sent: false; doNotSendUntilAfterHavdalah: boolean; note: string } {
  const lines = ["Shabbat at Chabad Young Professionals UES"];
  if (input.parsha) lines.push(input.parsha);
  if (input.candles) lines.push(`Candles: ${input.candles}`);
  if (input.havdalah) lines.push(`Shabbat ends: ${input.havdalah}`);
  if (input.event) {
    lines.push("");
    lines.push(input.event.title);
    if (input.event.start) lines.push(input.event.start);
    if (input.event.location) lines.push(input.event.location);
    if (input.event.url) lines.push(input.event.url);
  } else {
    lines.push("");
    lines.push(`Friday night: ${input.fridayPlace}`);
    lines.push("Shabbat morning: 163 E 67th, coffee lounge 9:00, services 10:00");
    lines.push("https://www.chabadyp.org/events");
  }
  lines.push("");
  lines.push("CYP programming is for Jews ages 21–38.");
  lines.push("Times can change. Confirm on https://www.chabadyp.org/shabbat");
  return {
    text: lines.join("\n"),
    sent: false,
    doNotSendUntilAfterHavdalah: input.duringShabbat,
    note: input.duringShabbat
      ? "Shabbat has started. This text is for after Havdalah. The server did not send it."
      : "Copy this yourself. The server does not text, email, or post it.",
  };
}

export function subscribeLinks(baseUrl: string): { ical: string; webcal: string; google: string; note: string } {
  const ical = `${baseUrl}/civicrm/event/ical?reset=1`;
  const webcal = ical.replace(/^https:/, "webcal:");
  return {
    ical,
    webcal,
    google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`,
    note: "This subscribes to public CYP events only. It does not RSVP you.",
  };
}

export function holidayNote(title: string): string {
  if (/fast|asara|tisha|gedaliah|esther/i.test(title)) {
    return "This is a fast day on the Hebcal calendar. Fast start and end are in the holiday list. People who are ill, pregnant, or otherwise exempt should ask a rabbi, not this bot. Do not schedule a meal during the fast.";
  }
  if (/pesach|passover/i.test(title)) {
    return "Pesach is coming. Use the official CYP event link if one is listed. This server does not book travel or sell chametz.";
  }
  if (/purim/i.test(title)) {
    return "Look for a CYP Megillah or Purim event before assuming there isn't one.";
  }
  return "Check upcoming CYP events before assuming the holiday has a special program.";
}
