/* ====================================================================== *
 *  OPENING HOURS: one source                                             *
 *                                                                        *
 *  `content.contact.schedule` is the office week as data: the days it   *
 *  opens and the hours. The live open/closed badge, the week strip and   *
 *  the hours note on the Contact page, the Google opening-hours markup   *
 *  and the Contact page's search description all read it, so changing    *
 *  the hours in the admin changes every one of them.                     *
 *                                                                        *
 *  Plain TypeScript with no React and no aliases: the build (vite.config *
 *  via seo.ts) imports it too.                                           *
 * ====================================================================== */

export type OfficeSchedule = {
  /** three-letter English day names: "Sat", "Sun", ... */
  openDays: string[];
  /** 24-hour "HH:MM" in Bangladesh time */
  opens: string;
  closes: string;
};

/** Index = JS weekday number (Sunday = 0). */
export const DAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** The office week as it is lived in Bangladesh: Saturday first. */
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

/** What the office kept before the schedule was editable, used only when a
 *  saved copy somehow lacks a usable schedule. */
export const DEFAULT_SCHEDULE: OfficeSchedule = {
  openDays: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"],
  opens: "10:00",
  closes: "18:00",
};

const TIME = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/** A schedule that is safe to compute with: unknown days dropped, a bad
 *  time replaced by the default one. */
export function cleanSchedule(s: Partial<OfficeSchedule> | undefined | null): OfficeSchedule {
  const days = Array.isArray(s?.openDays)
    ? s.openDays.filter((d) => (DAY_KEYS as readonly string[]).includes(d))
    : DEFAULT_SCHEDULE.openDays;
  const opens = typeof s?.opens === "string" && TIME.test(s.opens.trim()) ? s.opens.trim() : DEFAULT_SCHEDULE.opens;
  const closes = typeof s?.closes === "string" && TIME.test(s.closes.trim()) ? s.closes.trim() : DEFAULT_SCHEDULE.closes;
  return { openDays: days, opens: pad(opens), closes: pad(closes) };
}

function pad(t: string): string {
  const [h, m] = t.split(":");
  return `${h.padStart(2, "0")}:${m}`;
}

/** "10:00" -> 600 */
export function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** JS weekday numbers (Sunday = 0) the office opens on. */
export function openDayNumbers(s: OfficeSchedule): number[] {
  return s.openDays
    .map((d) => (DAY_KEYS as readonly string[]).indexOf(d))
    .filter((n) => n >= 0);
}

/** Open days in office-week order, full names: ["Saturday", ..., "Thursday"]. */
export function openDayNames(s: OfficeSchedule): string[] {
  const open = new Set(openDayNumbers(s));
  return WEEK_ORDER.filter((d) => open.has(d)).map((d) => DAY_NAMES[d]);
}

/** "Saturday to Thursday" when the open days run unbroken through the
 *  office week, otherwise "Saturday, Monday and Wednesday". */
export function describeDays(s: OfficeSchedule): string {
  const open = new Set(openDayNumbers(s));
  const run = WEEK_ORDER.map((d) => open.has(d));
  const names = openDayNames(s);
  if (names.length === 0) return "";
  if (names.length === 7) return "Every day";
  if (names.length === 1) return names[0];
  const first = run.indexOf(true);
  const last = run.lastIndexOf(true);
  const unbroken = run.slice(first, last + 1).every(Boolean);
  if (unbroken && names.length > 2) return `${names[0]} to ${names[names.length - 1]}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** "10:00 to 18:00" */
export function describeTimes(s: OfficeSchedule): string {
  return `${s.opens} to ${s.closes}`;
}
