export const LIMITS = {
  willNot: [
    "Submit an RSVP or fill out a registration form.",
    "Take a card, donation, or membership payment.",
    "Book travel, including Pesach in Greece.",
    "Text, email, or post a message.",
    "Look up or match members, donors, hosts, or shidduch contacts.",
    "Rule on halacha. That includes fasting exemptions, Shema deadlines, and what is kosher.",
  ],
  instead: {
    rsvp: "https://www.chabadyp.org/events",
    give: "https://www.chabadyp.org/donate",
    connect: "https://www.chabadyp.org/connect",
    shabbat: "https://www.chabadyp.org/shabbat",
    halacha: "The Connect page lists a Halacha Q&A WhatsApp. This server does not join it or answer it.",
  },
};

export function missingPhrases(text: string, phrases: string[]): string[] {
  const haystack = text.toLowerCase();
  return phrases.filter((phrase) => !haystack.includes(phrase.toLowerCase()));
}
