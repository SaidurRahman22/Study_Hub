import { useEffect, useState } from "react";
import {
  DAY_NAMES,
  openDayNumbers,
  toMinutes,
  type OfficeSchedule,
} from "@/lib/officeHours";

/* ====================================================================== *
 *  IS THE OFFICE OPEN RIGHT NOW?                                         *
 *                                                                        *
 *  The one question every visitor to a contact page has and no contact   *
 *  page answers. Computed in Bangladesh time (Asia/Dhaka), not the       *
 *  visitor's: a student abroad, or a parent in another time zone, needs  *
 *  to know whether a call will be picked up in Tangail, not what time it *
 *  is where they are.                                                    *
 *                                                                        *
 *  The days and hours come from `content.contact.schedule`, the same     *
 *  data the week strip, the hours note and the Google opening-hours      *
 *  markup read (see lib/officeHours.ts), so the badge cannot contradict  *
 *  the hours printed beside it.                                          *
 * ====================================================================== */

export { DAY_NAMES };

const WEEKDAY: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** Today's weekday and the minute of the day, in Dhaka. */
export function dhakaNow(at: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    day: WEEKDAY[get("weekday")] ?? 0,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export type OfficeStatus = {
  open: boolean;
  /** "Open now, until 18:00" / "Closed now, opens Saturday at 10:00" */
  label: string;
  /** Today's weekday in Dhaka (Sunday = 0). */
  today: number;
};

export function officeStatus(schedule: OfficeSchedule, at: Date = new Date()): OfficeStatus {
  const { day, minutes } = dhakaNow(at);
  const days = openDayNumbers(schedule);
  const openAt = toMinutes(schedule.opens);
  const closeAt = toMinutes(schedule.closes);
  const openToday = days.includes(day);

  if (openToday && minutes >= openAt && minutes < closeAt) {
    return { open: true, label: `Open now, until ${schedule.closes}`, today: day };
  }
  if (openToday && minutes < openAt) {
    return { open: false, label: `Opens today at ${schedule.opens}`, today: day };
  }
  // closed for the rest of today: find the next opening day
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    if (days.includes(d)) {
      const when = i === 1 ? "tomorrow" : DAY_NAMES[d];
      return {
        open: false,
        label: `Closed now, opens ${when} at ${schedule.opens}`,
        today: day,
      };
    }
  }
  return { open: false, label: "Closed now", today: day };
}

/**
 * The live status, re-checked every minute. `null` until mounted, so the
 * first render never states a time-dependent fact it computed somewhere
 * else (a build machine, a crawler): callers show the plain hours instead.
 */
export function useOfficeStatus(schedule: OfficeSchedule): OfficeStatus | null {
  const [status, setStatus] = useState<OfficeStatus | null>(null);
  const key = `${schedule.openDays.join(",")}|${schedule.opens}|${schedule.closes}`;
  useEffect(() => {
    const tick = () => setStatus(officeStatus(schedule));
    tick();
    const t = window.setInterval(tick, 60_000);
    return () => window.clearInterval(t);
    // re-run when the schedule's values change, not on every new object
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return status;
}
