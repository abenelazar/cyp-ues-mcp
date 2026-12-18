export const SNAPSHOT = "2026-12-17";

export const SITE = "https://www.chabadyp.org";

export const POLICY = {
  ages: "CYP UES programming is for Jews ages 21–38. Please respect that policy.",
  privacy:
    "Do not collect, store, or repeat other people's contact information. CYP says contact details are used only to update people on community activity and are not shared without permission.",
  payments:
    "Do not take card numbers or submit donations, membership, or RSVPs. Send the official link.",
  people:
    "Do not look up, list, or match members, donors, hosts, or shidduch contacts. Official pages may name partners; do not turn that into a directory.",
  unofficial:
    "This connector is unofficial. It reads public pages and Hebcal. Confirm times and prices on chabadyp.org before you go or give.",
};

export const CONTACT = {
  name: "Chabad Young Professionals UES",
  email: "office@chabadyp.org",
  phone: "347-451-4375",
  address: "419 E 77th Street, New York, NY",
  fridayNight: "163 E 67th Street (standing Shabbat page; this week's event page can differ)",
  parkEast: "164 E 68th Street",
  zoom: "https://zoom.us/j/7188012124",
  zoomId: "718-801-2124",
};

export const SHABBAT_SCHEDULE = {
  source: `${SITE}/shabbat`,
  asOf: SNAPSHOT,
  friday: {
    name: "Holy Hour Happy Hour",
    location: "163 E 67th Street",
    note: "Standing page says the Friday time varies. Use this week's event, not a remembered time.",
    follows: "Mincha and Kabbalat Shabbat, then Kiddush and Happy Hour",
    rsvp: `${SITE}/events`,
  },
  saturday: {
    location: "163 E 67th Street",
    schedule: [
      { time: "9:00 AM – 2:00 PM", name: "Coffee Lounge" },
      { time: "9:30 AM", name: "Chassidus" },
      { time: "10:00 AM", name: "Services begin" },
      { time: "11:30 AM", name: "Foundations Minyan with Rabbi Avi Winner, then Kiddush and Farbrengen" },
    ],
  },
  kiddushSponsor: `${SITE}/civicrm/contribute/transact?reset=1&id=7`,
  nameForPrayer: "https://rb.gy/ma6mcj",
};

export const CLASSES = [
  {
    name: "Torah Academy",
    when: "Sundays 9:45am–3:00pm",
    detail: "Brunch, tefillin, and classes. Specialty Sundays are on the events calendar.",
    url: `${SITE}/events`,
    whatsapp: "https://chat.whatsapp.com/HFJmJ5KztvR4wbi0Yrek4u",
  },
  {
    name: "Wedding classes",
    when: "Weekly",
    with: "Rabbi Yosef and Devora Wilhelm",
    url: "https://www.mazeltovandbeyond.com/mikvah",
  },
  {
    name: "Women's Torah Class",
    when: "Mondays 7:30pm",
    url: `${SITE}/classes`,
    whatsapp: "https://chat.whatsapp.com/JqW0OXsXq1tAFBGenYCPp0",
  },
  {
    name: "Men's Shiur",
    when: "Mondays 8:00pm",
    url: `${SITE}/classes`,
  },
  {
    name: "Rabbinic Semicha Program",
    when: "Wednesdays 7:00–9:00pm",
    url: "https://app.lemaanyilmedu.com/ues/",
  },
  {
    name: "Lunch and Learn",
    when: "Thursdays 12:30pm",
    url: `${SITE}/classes`,
  },
  {
    name: "Daily Chumash with Rabbi Yaya",
    when: "Daily on Zoom",
    url: CONTACT.zoom,
    zoom: CONTACT.zoom,
    whatsapp: "https://chat.whatsapp.com/L6WvQSvrnow9WF1t5lwfSv",
  },
  {
    name: "Daily Tanya with Rabbi Yaya",
    when: "Daily on Zoom",
    url: CONTACT.zoom,
    zoom: CONTACT.zoom,
    whatsapp: "https://chat.whatsapp.com/BlQ95TiOcLY9qFkK23sBhp",
  },
  {
    name: "General daily study",
    url: "https://www.chabad.org/dailystudy/default_cdo/jewish/Daily-Study.htm",
  },
  {
    name: "Class archives",
    url: "https://www.youtube.com/user/chabadypues/featured",
  },
];

export const CONNECT = {
  source: `${SITE}/connect`,
  asOf: SNAPSHOT,
  who: "Young Jews ages 21–38 on the Upper East Side.",
  emailList: `${SITE}/civicrm/profile/create?gid=28`,
  mainWhatsapp: "https://chat.whatsapp.com/B9ASJz8f8vYGEUvVYKopHQ",
  whatsappAccess: `${SITE}/connect`,
  whatsappGroupsNamedOnSite: [
    "Announcements (events)",
    "Couples Chat (engaged and married)",
    "CYP UES Women",
    "Shiduch Chat",
    "Halacha Q&A",
    "CYP Alumni",
  ],
  whatsappNote:
    "Group access other than the published class and main-group links goes through the Connect page. This server does not join chats, read them, or introduce people.",
  meetTheWilhelms: `${SITE}/meet-us`,
  mazelTov: "https://docs.google.com/forms/d/e/1FAIpQLSfmdg6SVli8GBq7z5b3W30d3-md7avdOnb5vnvRi3gcOzSjsw/viewform",
  beALeader: "https://forms.gle/WvCPhzLQHj87Uc7Z6",
  joinUs: `${SITE}/join-us`,
  social: {
    instagram: "https://www.instagram.com/chabadypues/",
    facebook: "https://www.facebook.com/people/Chabad-Young-Professionals-UES/100064478150648/",
    youtube: "https://www.youtube.com/channel/UCpRbu0rJ6jKHPbSpONfXAcA",
    podcast: "https://open.spotify.com/show/0MuJJ3PwhgWQXyDF1ZXDeo",
    photos: "https://www.flickr.com/photos/147098529@N02/albums",
  },
  more: {
    ohelBus: "https://bustoohel.com/",
    letterToTheRebbe: "https://www.ohelchabad.org/templates/articlecco_cdo/aid/78453/jewish/Send-A-Letter-Online.htm",
    jewishUes: `${SITE}/jewish-upper-east-side`,
  },
};

export const GIVING = {
  source: `${SITE}/donate`,
  asOf: SNAPSHOT,
  donate: `${SITE}/donate`,
  otherPaymentMethods: `${SITE}/civicrm/contribute/transact?id=20`,
  suggestedAmounts: ["$100", "$180", "$360", "$500", "$720", "$1000"],
  cadence: ["one-time", "monthly"],
  matchingCampaign: {
    name: "Matching campaign",
    url: "https://charidy.com/cypues26",
    note: "The homepage said the matching campaign was live on the snapshot date. Confirm the campaign page.",
  },
  membership: {
    url: `${SITE}/member`,
    signup: "https://parkeastsynagogue.org/new-membership-application/",
    prices: [
      { label: "Single, under 35", amount: "$1,500" },
      { label: "Single", amount: "$1,700" },
      { label: "Couple/family, under 35", amount: "$2,600" },
      { label: "Couple/family", amount: "$3,500" },
    ],
    notes: [
      "Payments can be made in monthly increments.",
      "Includes High Holiday seats.",
      "Member-only events during the year.",
      "Member discounts for space rental and events.",
    ],
  },
  clubs: [
    { name: "The 1% Club", detail: "Anchor of CYP's full budget", url: `${SITE}/1-club` },
    { name: "Investors Club", detail: "Annual gifts of $6,000–$18,000", url: `${SITE}/investors` },
    { name: "Sustainers Club (Club54)", detail: "Monthly gifts of $54 / $108 / $162 / $216", url: `${SITE}/club54` },
    { name: "Alumni Club", detail: "Monthly gifts of $100 / $200 / $300 / $400", url: `${SITE}/alumni-club` },
  ],
  clubsIndex: `${SITE}/cyp-clubs`,
  kiddushSponsor: `${SITE}/civicrm/contribute/transact?reset=1&id=7`,
  loungeAndAcademySponsor: `${SITE}/civicrm/contribute/transact?id=30`,
  budget: {
    url: `${SITE}/budget`,
    note: "The budget page had no published figures on the snapshot date.",
  },
};

export const MEZUZAH = {
  source: `${SITE}/mezuzah`,
  asOf: SNAPSHOT,
  summary:
    "CYP UES helps young professionals get kosher mezuzot, put them up, and have them checked.",
  services: [
    "Purchase new kosher mezuzot",
    "Assistance putting up mezuzot",
    "Mezuzah checking / kashrut verification",
    "Guidance on placement and requirements",
  ],
  sponsor: `${SITE}/civicrm/contribute/transact?id=32`,
  purchase: `${SITE}/civicrm/contribute/transact?id=33`,
  learn: "https://www.chabad.org/library/article_cdo/aid/278476/jewish/Mezuzah.htm",
  ambassadorEmail: "marielcdweck@gmail.com",
  officeEmail: CONTACT.email,
};

export const GIVERS = {
  source: `${SITE}/givers`,
  asOf: SNAPSHOT,
  summary:
    "Once a month, CYP Givers matches Upper East Side young professionals (ages 21–39 on that page) to a home-hosted Shabbat meal. CYP does the matching. This server does not.",
  upcomingDatesAsPublished: ["February 20", "March 20"],
  yearNote: "The page did not state the year. Confirm on the Givers page.",
  hostForm: "https://docs.google.com/forms/d/e/1FAIpQLSe7BHqcU7Q5ssUGqhhc0QsQ7dU9eZ1NUFGpI4c2aD-PZhB3bA/viewform",
  guestForm: "https://docs.google.com/forms/d/e/1FAIpQLSe2VkUW6V8gYTfRLRPEcOwSNiuSan9G-ifdzWEvnAHSIfdD1A/closedform",
  guestFormNote: "The guest link on the site currently points at a closed form. If it will not open, use the Givers page or email.",
  contact: "Cypgivers@gmail.com",
  chairs: ["Naomi Brill", "Zoe Jonasz"],
};

export const MINYANIM = {
  source: `${SITE}/jewish-upper-east-side`,
  asOf: SNAPSHOT,
  note: "Times are as CYP published them. Confirm with the shul before you go.",
  weekdayShacharit: [
    { name: "Park East Synagogue", address: "163 East 67th Street", time: "7:45 AM" },
    { name: "Manhattan Sephardic Congregation", address: "325 East 75th Street", time: "6:45 AM early; 8:30–8:45 AM late, varies" },
    { name: "The Altneu", address: "107 East 70th Street", time: "7:00 AM and 7:45 AM Mon–Thu; 7:45 AM Friday" },
    { name: "Chabad Upper East Side", address: "419 East 77th Street", time: "7:30 AM" },
    { name: "Kehilath Jeshurun", address: "125 East 85th Street", time: "Ashkenazic 8:30 AM; Sephardic 7:15 AM Mon–Fri" },
    { name: "Fifth Avenue Synagogue", address: "5 East 62nd Street", time: "8:00 AM" },
    { name: "Edmond J. Safra Synagogue", address: "11 East 63rd Street", time: "Check the synagogue calendar" },
    { name: "Congregation B'nai Israel (Ralbag)", address: "335 East 77th Street", time: "7:15 AM" },
  ],
  weekdayMinchaMaariv: [
    { name: "Fifth Avenue Synagogue", address: "5 East 62nd Street", time: "Mincha/Maariv 6:45 PM", url: "https://fifthavenuesynagogue.shulcloud.com" },
    { name: "Kehilath Jeshurun", address: "125 East 85th Street", time: "Mincha/Maariv 6:45 PM" },
    { name: "Park East Synagogue", address: "163 East 67th Street", time: "Mincha 6:30 PM; Maariv was not clearly listed" },
    { name: "Congregation B'nai Israel (Ralbag)", address: "335 East 77th Street", time: "7:00 PM" },
  ],
  shabbatShacharit: [
    { name: "Chabad Upper East Side", address: "419 East 77th Street", time: "9:30 AM" },
    { name: "Park East Synagogue", address: "163 East 67th Street", time: "9:00 AM" },
    { name: "Kehilath Jeshurun", address: "125 East 85th Street", time: "Hashkama 7:10 AM; main 9:00 AM; later minyanim about 9:30 AM" },
    { name: "Manhattan Sephardic Congregation", address: "325 East 75th Street", time: "8:30 AM" },
    { name: "The Altneu", address: "107 East 70th Street", time: "9:30–11:30 AM" },
  ],
};

export const RESTAURANTS = {
  source: `${SITE}/jewish-upper-east-side`,
  asOf: SNAPSHOT,
  note: "Certification is as CYP listed it. Confirm before you eat.",
  dairy: [
    { name: "Patis Bakery & Cafe", address: "1311 Lexington Ave", certification: "OU" },
    { name: "Saba's Pizza", address: "1217 Lexington Avenue", certification: "Cholov Yisroel, Pas Yisroel, Shomer Shabbat" },
    { name: "Libbi", address: "205 East 81st Street", certification: "OK" },
    { name: "Lox at the Jewish Museum", address: "1109 5th Ave", certification: "OU" },
    { name: "Bagels & Co.", address: "500 East 76th Street", certification: "VKM" },
  ],
  meat: [
    { name: "Grill Point", address: "1215 Lexington Ave", certification: "OU Glatt" },
    { name: "Eighteen Restaurant", address: "240 East 81st Street", certification: "OK, mashgiach temidi" },
    { name: "Sip & Sizzle", address: "1599 York Ave", certification: "OU Glatt" },
    { name: "Rothschild TLV", address: "1129 Lexington Ave", certification: "Kosher / Glatt" },
    { name: "BIS", address: "1207 Lexington Ave", certification: "Kosher" },
  ],
};

export type GuideEntry = { title: string; text: string; url: string; tags: string[] };

export function guideEntries(): GuideEntry[] {
  const entries: GuideEntry[] = [
    {
      title: "Shabbat at CYP",
      text: "Friday Holy Hour at 163 E 67th, time varies. Shabbat morning coffee lounge 9am, Chassidus 9:30, services 10:00, Foundations minyan 11:30.",
      url: SHABBAT_SCHEDULE.source,
      tags: ["shabbat", "friday", "kiddush", "holy hour"],
    },
    {
      title: "Get connected",
      text: "Email list, main WhatsApp, meet the Wilhelms, mazel tov form, leader form. Ages 21–38.",
      url: CONNECT.source,
      tags: ["whatsapp", "email", "new", "connect", "wilhelm"],
    },
    ...CLASSES.map((item) => ({
      title: item.name,
      text: `${item.when}. ${"detail" in item ? item.detail ?? "" : ""} ${"with" in item ? item.with ?? "" : ""}`.trim(),
      url: item.url,
      tags: ["class", "learn", item.name.toLowerCase()],
    })),
    ...GIVING.clubs.map((club) => ({
      title: club.name,
      text: club.detail,
      url: club.url,
      tags: ["give", "donate", "club", "member"],
    })),
    {
      title: "Membership",
      text: GIVING.membership.prices.map((price) => `${price.label} ${price.amount}`).join("; "),
      url: GIVING.membership.url,
      tags: ["member", "high holidays", "donate"],
    },
    {
      title: "Mezuzah program",
      text: MEZUZAH.summary,
      url: MEZUZAH.source,
      tags: ["mezuzah", "home"],
    },
    {
      title: "Shabbat Across the UES",
      text: `${GIVERS.summary} Dates as published: ${GIVERS.upcomingDatesAsPublished.join(", ")}.`,
      url: GIVERS.source,
      tags: ["host", "guest", "meal", "givers", "shabbat"],
    },
    ...MINYANIM.weekdayShacharit.map((row) => ({
      title: `${row.name} weekday Shacharit`,
      text: `${row.time} at ${row.address}`,
      url: MINYANIM.source,
      tags: ["minyan", "shacharit", "weekday", row.name.toLowerCase()],
    })),
    ...RESTAURANTS.dairy.map((row) => ({
      title: row.name,
      text: `Dairy. ${row.address}. ${row.certification}`,
      url: RESTAURANTS.source,
      tags: ["kosher", "dairy", "restaurant", "food"],
    })),
    ...RESTAURANTS.meat.map((row) => ({
      title: row.name,
      text: `Meat. ${row.address}. ${row.certification}`,
      url: RESTAURANTS.source,
      tags: ["kosher", "meat", "restaurant", "food"],
    })),
  ];
  return entries;
}

export function searchGuide(query: string, limit = 8): GuideEntry[] {
  const tokens = query.toLowerCase().split(/\s+/).filter((token) => token.length > 1);
  if (tokens.length === 0) return [];
  return guideEntries()
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const text = `${entry.text} ${entry.tags.join(" ")}`.toLowerCase();
      let score = 0;
      for (const token of tokens) {
        if (title.includes(token)) score += 3;
        else if (text.includes(token)) score += 1;
        else score -= 2;
      }
      return { entry, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row) => row.entry);
}

export function newcomerPath(interest = ""): { interest: string; steps: { title: string; detail: string; url: string }[] } {
  const text = interest.toLowerCase();
  const steps: { title: string; detail: string; url: string }[] = [];
  const push = (title: string, detail: string, url: string) => steps.push({ title, detail, url });

  if (!text || /new|first|start|arrive/.test(text)) {
    push("Come for Shabbat", "Friday night time varies; Shabbat morning starts with the coffee lounge at 9:00 AM.", SHABBAT_SCHEDULE.source);
    push("Get on the lists", "Join the email list and the main WhatsApp from the Connect page.", CONNECT.source);
    push("Meet the Wilhelms", "The Connect page links a short intro.", CONNECT.meetTheWilhelms);
  }
  if (/hebrew|siddur|read/.test(text)) {
    push("Hebrew Reading Course", "Look on the events calendar for the current 14-week Sunday course with Rabbi Yaya Wilhelm.", `${SITE}/events`);
    push("Daily Chumash", "Zoom ID 718-801-2124, with a class WhatsApp on the classes page.", `${SITE}/classes`);
  }
  if (/lunch|weeknight|week day|after work|class|learn/.test(text)) {
    push("Lunch and Learn", "Thursdays at 12:30pm.", `${SITE}/classes`);
    push("Monday night", "Women's Torah Class at 7:30pm or Men's Shiur at 8:00pm.", `${SITE}/classes`);
  }
  if (/host|meal|guest|dinner|givers/.test(text)) {
    push("Shabbat Across the UES", "Sign up as a host or guest. CYP matches tables. This server does not.", GIVERS.source);
  }
  if (/giv|donat|member|club|sponsor/.test(text)) {
    push("Pick a lane", "One-time donate, monthly Club54, membership, or a kiddush sponsorship. Use the official form.", GIVING.clubsIndex);
  }
  if (/coupl|engag|married|wedding/.test(text)) {
    push("Couples", "Couples chat access is requested from the Connect page. Wedding classes are with Rabbi Yosef and Devora Wilhelm.", CONNECT.source);
  }
  if (steps.length === 0) {
    push("Start with this week", "Check Shabbat and the events calendar, then join the email list.", `${SITE}/events`);
  }
  return { interest: interest || "new", steps: steps.slice(0, 6) };
}
