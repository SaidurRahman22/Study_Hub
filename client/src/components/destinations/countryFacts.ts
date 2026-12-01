import type { Country } from "@/lib/countries";

/* ====================================================================== *
 *  Derived facts for the destination pages                               *
 *                                                                        *
 *  Everything here is computed from the country data (content.countries,*
 *  shaped by lib/countries.ts; its figures were checked against official *
 *  sources and are edited in the admin, not here).                       *
 *  Nothing new is asserted: the months are read out of the `intakes`     *
 *  sentence, the teaching-language group out of the `language` field,   *
 *  and money is only ever formatted in the country's own currency. No    *
 *  exchange rates, so no cross-currency "cheapest" ranking.             *
 * ====================================================================== */

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Month indexes (0-11) named in a country's `intakes` sentence. */
export function intakeMonths(c: Country): number[] {
  const out: number[] = [];
  MONTHS.forEach((m, i) => {
    if (new RegExp(`\\b${m}\\b`, "i").test(c.intakes)) out.push(i);
  });
  return out;
}

/** True when the `language` field leads with English, i.e. English is a
 *  main language of teaching for international students there. */
export function teachesInEnglish(c: Country): boolean {
  return /^english\b/i.test(c.language.trim());
}

/** "the UK" and "the United States" read in a sentence ("Study in ...")
 *  where "UK" and "United States" do not. */
export function placeName(c: Pick<Country, "slug" | "name">): string {
  if (c.slug === "united-kingdom") return "the UK";
  const name = c.name.trim();
  return /^(United\s|US$|USA$|UK$)/.test(name) ? `the ${name}` : name;
}

/** A currency code typed wrongly in the admin must not take the page down:
 *  Intl throws on an unknown code, so fall back to "XYZ 1,234". */
function formatMoney(n: number, currency: string, opts: Intl.NumberFormatOptions) {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, ...opts }).format(n);
  } catch {
    return `${currency} ${new Intl.NumberFormat("en-GB", { ...opts }).format(n)}`;
  }
}

export const money = (n: number, currency: string) =>
  formatMoney(n, currency, { maximumFractionDigits: 0 });

/** Compact, for cards: "₩4.3M", "AUD 30K". */
export const moneyShort = (n: number, currency: string) =>
  formatMoney(n, currency, { notation: "compact", maximumFractionDigits: 1 });

export const range = (lo: number, hi: number, currency: string, short = false) => {
  const f = short ? moneyShort : money;
  return `${f(lo, currency)} to ${f(hi, currency)}`;
};
