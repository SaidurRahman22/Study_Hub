import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import {
  isPlaceholderMapEmbed,
  mapEmbedForAddress,
  safeHref,
  safeMapEmbed,
} from "@/lib/safe-url";
import { phoneDisplay, phoneHref } from "@/lib/phone";
import StatusPill from "./StatusPill";
import { DAY_NAMES, type OfficeStatus } from "./useOfficeStatus";
import { openDayNumbers, WEEK_ORDER, type OfficeSchedule } from "@/lib/officeHours";
import "@/styles/about-sections.css";
import "@/styles/contact.css";

/* ====================================================================== *
 *  CONTACT: visit the office                                             *
 *                                                                        *
 *  The working map stays (a real Google embed of the office address:    *
 *  this is the one place a visitor needs turn-by-turn, not a picture),   *
 *  framed with a pinned address card. Beside it the week is drawn as     *
 *  seven days, the office week starting on Saturday as Bangladesh's does,*
 *  with today marked, so "can I come in today?" is answered at a glance  *
 *  before anyone reads the hours sentence.                               *
 *                                                                        *
 *  The four district photographs that used to follow this section are   *
 *  gone, as on the About page: they made the town the subject.           *
 * ====================================================================== */

/** The office week, as it is lived: Saturday first. */
const WEEK = WEEK_ORDER;

export default function ContactVisit({
  title,
  lead,
  address,
  hours,
  schedule,
  phone2,
  mapEmbedUrl,
  directionsUrl,
  status,
}: {
  /** content.contact.visit */
  title: string;
  lead: string;
  address: string;
  hours: string;
  /** which days the strip marks open: content.contact.schedule */
  schedule: OfficeSchedule;
  phone2: string;
  mapEmbedUrl: string;
  directionsUrl: string;
  status: OfficeStatus | null;
}) {
  const head = useInView<HTMLDivElement>(0.3);
  const week = useInView<HTMLOListElement>(0.4);
  const openDays = openDayNumbers(schedule);

  /* A pasted Google embed wins only when it is a real one: the stored value
     was a template with placeholder coordinates ~16 km from the office, so
     anything that looks like that falls back to geocoding the address. And
     only a real Google Maps URL is ever framed: a javascript: URL in an
     iframe src would run in this page's own origin. */
  const embed =
    (!isPlaceholderMapEmbed(mapEmbedUrl) ? safeMapEmbed(mapEmbedUrl) : undefined) ??
    safeMapEmbed(mapEmbedForAddress(address));

  return (
    <section
      id="visit"
      className="lp-section lp-field-step ct2-visit"
      aria-labelledby="contact-visit"
    >
      <div className="lp-frame">
        {/* The heading runs across the top, and everything practical goes in
            ONE card beside the map, in three separated groups. The first
            version stacked seven blocks down a narrow column (address,
            status, a week strip repeating "10:00 to 18:00" six times, two
            buttons) and read as congested. Now the hours are stated once,
            from the CMS, and the strip only shows which days are open. */}
        <div ref={head.ref} {...head.stateProps} className="ab-stagger ct2-visit-head">
          <p className="lp-meta">Visit us</p>
          <h2 id="contact-visit" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{lead}</p>
        </div>

        <div className="ct2-visit-grid">
          <div className="ct2-info">
            <div className="ct2-info-group">
              <p className="ct2-info-label">
                <MapPin size={16} aria-hidden="true" />
                Address
              </p>
              <p className="ct2-info-value">{address}</p>
            </div>

            <div className="ct2-info-group">
              <p className="ct2-info-label">
                <Clock size={16} aria-hidden="true" />
                Opening hours
              </p>
              <StatusPill status={status} hours={hours} className="mt-3" />
              <ol
                ref={week.ref}
                {...week.stateProps}
                className="ct2-week mt-4"
                aria-label="Days the office is open"
              >
                {WEEK.map((d, i) => {
                  const open = openDays.includes(d);
                  const isToday = status?.today === d;
                  const said =
                    DAY_NAMES[d] +
                    (open ? ": open" : ": closed") +
                    (isToday ? ", today" : "");
                  return (
                    <li
                      key={d}
                      className="ct2-day"
                      data-open={open ? "true" : undefined}
                      data-today={isToday ? "true" : undefined}
                      style={{ "--i": i } as React.CSSProperties}
                      aria-label={said}
                    >
                      <span className="ct2-day-name" aria-hidden="true">
                        {DAY_NAMES[d].slice(0, 3)}
                      </span>
                      <span className="ct2-day-mark" aria-hidden="true" />
                    </li>
                  );
                })}
              </ol>
              <p className="ct2-info-note">{hours}</p>
            </div>

            <div className="ct2-info-group ct2-info-actions">
              <a
                href={safeHref(directionsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-btn lp-btn-ink w-full"
              >
                Get directions
                <ArrowRight size={17} aria-hidden="true" />
              </a>
              {phone2 && (
                <a href={phoneHref(phone2)} className="ct2-info-call">
                  <Phone size={16} aria-hidden="true" />
                  Call ahead: {phoneDisplay(phone2)}
                </a>
              )}
            </div>
          </div>

          <div className="ct2-map">
            {embed && (
              <iframe
                src={embed}
                title="Map showing the Study Hub BD office"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
            <p className="ct2-map-card" aria-hidden="true">
              <span className="ct2-map-pin" />
              <span>
                <strong>Study Hub BD</strong>
                <span className="ct2-map-sub">{address.split(",")[0]}</span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
