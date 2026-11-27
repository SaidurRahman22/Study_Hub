import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { HERO_DESTINATIONS, HERO_ORIGIN } from "@/lib/hero/destinations";
import { safeHref } from "@/lib/safe-url";
import { phoneDisplay, phoneHref } from "@/lib/phone";
import { useInView } from "./useInView";
import { LAND_DOTS, MAP_H, MAP_W, project } from "./worldDots";
import "@/styles/about-sections.css";

/* ====================================================================== *
 *  FIND US: one office, ten routes                                       *
 *                                                                        *
 *  This section used to be four photographs of Tangail. They made the    *
 *  district the subject. The business case is the opposite: you get      *
 *  face-to-face advice locally, and your application goes out to ten     *
 *  countries. So the picture is now that sentence drawn: a dotted world, *
 *  the office as a gold beacon, and a flight arc drawing out from it to  *
 *  each destination in turn.                                             *
 *                                                                        *
 *  THE LIVE THING: the routes tour themselves, one every few seconds,    *
 *  and the readout under the map names the city and its intakes. Point   *
 *  at (or tab to) a country in the list and the tour stops on that       *
 *  route. Every country in the list is a real link to its guide.         *
 *                                                                        *
 *  NO THIRD PARTY: the land is precomputed from Natural Earth (public     *
 *  domain) into ./worldDots.ts. No map tiles, no Google embed, no        *
 *  cookies, about 10 KB gzipped. The "Get directions" button is the one  *
 *  place a map service is involved, and only when the visitor asks.      *
 *                                                                        *
 *  Coordinates and intakes come from lib/hero/destinations.ts, the same  *
 *  source the home globe reads, so the two cannot disagree.              *
 * ====================================================================== */

type Props = {
  /** about.officeMap; `{count}` in the lead becomes the number of destinations drawn */
  title: string;
  lead: string;
  address: string;
  hours: string;
  phone: string;
  directionsUrl: string;
};

const TOUR_MS = 2800;

/** A flight arc: a quadratic curve bowed upward by a share of its length. */
function arcPath(ax: number, ay: number, bx: number, by: number) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const len = Math.hypot(bx - ax, by - ay);
  return `M${ax.toFixed(1)} ${ay.toFixed(1)}Q${mx.toFixed(1)} ${(my - len * 0.32).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
}

const slugOf = (label: string) => label.toLowerCase().replace(/\s+/g, "-");

export default function OfficeMapSection({
  title,
  lead,
  address,
  hours,
  phone,
  directionsUrl,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const view = useInView<HTMLDivElement>(0.3);
  const head = useInView<HTMLDivElement>(0.3);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [motion, setMotion] = useState(false);
  const [inView, setInView] = useState(false);

  const dests = useMemo(
    () => HERO_DESTINATIONS.filter((d) => d.enabled).sort((a, b) => a.order - b.order),
    [],
  );
  const [ox, oy] = project(HERO_ORIGIN.lon, HERO_ORIGIN.lat);
  const routes = useMemo(
    () =>
      dests.map((d) => {
        const [x, y] = project(d.lon, d.lat);
        return { ...d, x, y, path: arcPath(ox, oy, x, y) };
      }),
    [dests, ox, oy],
  );

  /* Motion is decided once, on the client: the comets and the self-running
     tour exist only for a reader who has not asked for less of it. */
  useEffect(() => {
    setMotion(
      typeof matchMedia === "function" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, []);

  /* The tour only runs while the map is on screen; off screen it would be
     a timer re-rendering a section nobody is looking at. */
  useEffect(() => {
    const el = view.ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => setInView(!!e?.isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [view.ref]);

  useEffect(() => {
    if (!motion || held || !inView) return;
    const t = window.setInterval(
      () => setActive((a) => (a + 1) % routes.length),
      TOUR_MS,
    );
    return () => window.clearInterval(t);
  }, [motion, held, inView, routes.length]);

  const cur = routes[active];

  return (
    <section className="lp-section om-sec" aria-labelledby="find-title">
      <div className="lp-frame lp-grid items-center">
        <div className="col-span-12 lg:col-span-7">
          <div ref={view.ref} {...view.stateProps} className="om-card">
            <p className="om-chip">
              <span className="om-chip-dot" aria-hidden="true" />
              Head office: {HERO_ORIGIN.label}, Bangladesh
            </p>

            <svg
              className="om-svg"
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              role="img"
              aria-labelledby={`${uid}-t`}
            >
              <title id={`${uid}-t`}>
                Map of routes from our office in {HERO_ORIGIN.label},
                Bangladesh, to {routes.length} study destinations
              </title>
              <defs>
                <radialGradient id={`${uid}-glow`}>
                  <stop offset="0" stopColor="#d4af37" stopOpacity="0.55" />
                  <stop offset="1" stopColor="#d4af37" stopOpacity="0" />
                </radialGradient>
              </defs>

              <path className="om-land" d={LAND_DOTS} />

              <g className="om-arcs">
                {routes.map((r, i) => (
                  <path
                    key={r.code}
                    id={`${uid}-arc-${r.code}`}
                    d={r.path}
                    pathLength={1}
                    className="om-arc"
                    data-active={i === active ? "true" : undefined}
                    style={{ "--d": i } as React.CSSProperties}
                  />
                ))}
              </g>

              {motion && inView && (
                <g className="om-comets" aria-hidden="true">
                  {routes.map((r, i) => (
                    <circle key={r.code} r="3.2" className="om-comet">
                      <animateMotion
                        dur="3.2s"
                        begin={`${(i * 0.32).toFixed(2)}s`}
                        repeatCount="indefinite"
                        calcMode="spline"
                        keyTimes="0;1"
                        keySplines="0.45 0 0.25 1"
                      >
                        <mpath href={`#${uid}-arc-${r.code}`} />
                      </animateMotion>
                    </circle>
                  ))}
                </g>
              )}

              <g className="om-pins">
                {routes.map((r, i) => (
                  <g
                    key={r.code}
                    className="om-pin"
                    data-active={i === active ? "true" : undefined}
                    transform={`translate(${r.x.toFixed(1)} ${r.y.toFixed(1)})`}
                  >
                    <circle className="om-pin-halo" r="11" />
                    <circle className="om-pin-dot" r="4.5" />
                  </g>
                ))}
              </g>

              <g transform={`translate(${ox.toFixed(1)} ${oy.toFixed(1)})`}>
                <circle r="46" fill={`url(#${uid}-glow)`} />
                <circle className="om-ring" r="9" />
                <circle className="om-ring om-ring-2" r="9" />
                <circle className="om-origin" r="6.5" />
              </g>
            </svg>

            {/* the route being shown, in readable HTML rather than SVG text
                that would shrink to 7px on a phone */}
            <p className="om-readout" aria-live="polite">
              <span className="om-readout-from">{HERO_ORIGIN.label}</span>
              <ArrowRight size={15} aria-hidden="true" />
              <span key={cur?.code} className="om-readout-to">
                <strong>{cur?.city}</strong>, {cur?.label}
                <span className="om-readout-intake">
                  Intakes: {cur?.intake}
                </span>
              </span>
            </p>
          </div>

          <ul
            className="om-countries"
            aria-label="Our study destinations"
            onMouseLeave={() => setHeld(false)}
          >
            {routes.map((r, i) => (
              <li key={r.code}>
                <Link
                  href={`/destinations/${slugOf(r.label)}`}
                  className="om-country"
                  data-active={i === active ? "true" : undefined}
                  onMouseEnter={() => {
                    setHeld(true);
                    setActive(i);
                  }}
                  onFocus={() => {
                    setHeld(true);
                    setActive(i);
                  }}
                  onBlur={() => setHeld(false)}
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={head.ref}
          {...head.stateProps}
          className="col-span-12 lg:col-span-5 ab-stagger om-copy"
        >
          <p className="lp-meta">Visit us</p>
          <h2 id="find-title" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">
            {lead.replaceAll("{count}", String(routes.length))}
          </p>

          <dl className="om-facts mt-7">
            <div>
              <dt>Office</dt>
              <dd>{address}</dd>
            </div>
            <div>
              <dt>Opening hours</dt>
              <dd>{hours}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a className="lp-link" href={phoneHref(phone)}>
                  {phoneDisplay(phone)}
                </a>
              </dd>
            </div>
          </dl>

          <div className="lp-btn-row mt-8">
            <a
              href={safeHref(directionsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-btn lp-btn-ink"
            >
              Get directions
              <ArrowRight size={17} aria-hidden="true" />
            </a>
            <Link href="/contact" className="lp-btn lp-btn-quiet">
              All contact details
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
