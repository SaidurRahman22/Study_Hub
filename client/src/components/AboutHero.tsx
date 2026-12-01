import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useCountries, type Country } from "@/lib/countries";
import { asset } from "@/lib/asset";
import { placeName } from "@/components/destinations/countryFacts";

/* ====================================================================== *
 *  THE ABOUT OPENING                                                     *
 *                                                                        *
 *  What this hero has to say has changed. It used to open "From Tangail  *
 *  to ten countries" over one photograph of the gateway arch into town,  *
 *  which made the district the subject of the sentence. That reads as a  *
 *  local notice board, and it stops being true the first time the office *
 *  takes a student who did not grow up on Mymensingh Road.               *
 *                                                                        *
 *  So the headline is now about the work rather than the postcode, and   *
 *  the picture is not one place but ten: the destinations themselves,    *
 *  moving. Tangail has not been deleted from the page; it keeps the      *
 *  story section and the four photographs further down, where being the  *
 *  one office you can walk into is an argument rather than a limit.      *
 *                                                                        *
 *  THE LIVE THING: the destinations are not decoration. Every card is a  *
 *  real link to that country's guide, the rails stop the moment a        *
 *  pointer or a keyboard focus lands on them, and the picture is drawn   *
 *  from the same COUNTRIES data the rest of the site counts off, so it   *
 *  cannot drift out of date the way a hard-coded collage would.          *
 *                                                                        *
 *  PAGE WEIGHT: these use 440x550 crops from /images/country/card, not   *
 *  the full-width destination photographs. The full set is ~1.2 MB; the  *
 *  crops were ~210 KB for the first ten. This audience opens the site on a*
 *  phone, on mobile data, so the hero does not get to spend a megabyte   *
 *  on scenery.                                                           *
 * ====================================================================== */

/** Dealt alternately so neither rail is all cities or all coastline. */

type Props = {
  /** Small line above the headline. */
  eyebrow: string;
  /** CMS headline, in two parts: the second is set in gold. */
  title: string;
  highlight: string;
  subtitle: string;
  /** Read off the real service list rather than typed in. */
  serviceCount: number;
  onBook: () => void;
};

/**
 * A headline that rises a word at a time from behind its own baseline.
 *
 * Each word gets its own clipping box, so the words arrive as if they were
 * printed rather than faded in. The spaces are real text nodes between the
 * boxes, not margins: copying the headline has to give you a sentence.
 *
 * The clip box carries matching padding and negative margin so the box is
 * taller than the line: without it a `g` or a `y` is sheared off at the
 * bottom, which is the classic way this effect goes wrong.
 */
function Words({
  text,
  start,
  step = 55,
  gold = false,
}: {
  text: string;
  start: number;
  step?: number;
  gold?: boolean;
}) {
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="ab-w">
            <span
              className={`ab-w-i${gold ? " lp-gold" : ""}`}
              style={{ animationDelay: `${start + i * step}ms` }}
            >
              {w}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

function Card({ c, ghost }: { c: Country; ghost: boolean }) {
  const inner = (
    <>
      <Picture
        src={asset(c.cardPhoto)}
        alt=""
        width={440}
        height={550}
        decoding="async"
      />
      {/* No flag emoji here. Windows renders a regional-indicator pair as
          the two letters it is built from, so every card read "AU Australia",
          "DK Denmark", the one platform most of this audience's desktop
          traffic arrives on, printing the mechanism instead of the flag. */}
      <span className="ab-card-tag">{c.name}</span>
    </>
  );

  /* The second pass through the list exists only so the loop has somewhere
     to wrap to. It is a copy of content already on the page, so it is
     hidden from assistive tech and taken out of the tab order; otherwise
     every destination is announced and tabbed through twice. */
  if (ghost) {
    return (
      <span className="ab-card" aria-hidden="true">
        {inner}
      </span>
    );
  }

  return (
    <Link
      href={`/destinations/${c.slug}`}
      className="ab-card"
      aria-label={`Studying in ${placeName(c)}`}
    >
      {inner}
    </Link>
  );
}

function Rail({
  items,
  dir,
  seconds,
}: {
  items: Country[];
  dir: "fwd" | "rev";
  seconds: number;
}) {
  return (
    <div className="ab-rail">
      <div
        className="ab-rail-track"
        data-dir={dir}
        style={{ "--ab-run": `${seconds}s` } as CSSProperties}
      >
        {[0, 1].map((pass) =>
          items.map((c) => (
            <Card key={`${pass}-${c.slug}`} c={c} ghost={pass === 1} />
          )),
        )}
      </div>
    </div>
  );
}

export default function AboutHero({
  eyebrow,
  title,
  highlight,
  subtitle,
  serviceCount,
  onBook,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  /* The admin's country list, so an edited or re-photographed country
     shows here too. Alternate countries go to each rail. */
  const COUNTRIES = useCountries();
  const RAIL_A = COUNTRIES.filter((_, i) => i % 2 === 0);
  const RAIL_B = COUNTRIES.filter((_, i) => i % 2 === 1);

  /* Pointer parallax. Two separate guards, both deliberate: a touch device
     has no hovering pointer to track, and someone who has asked for less
     motion should not get a layer that follows their cursor. The eased
     follow runs on rAF and parks itself the moment it has caught up, so an
     idle page is not holding a frame loop open. */
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof matchMedia !== "function") return;
    if (!matchMedia("(hover: hover)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const tick = () => {
      cx += (tx - cx) * 0.07;
      cy += (ty - cy) * 0.07;
      el.style.setProperty("--ab-tx", cx.toFixed(4));
      el.style.setProperty("--ab-ty", cy.toFixed(4));
      raf =
        Math.abs(tx - cx) > 0.0015 || Math.abs(ty - cy) > 0.0015
          ? requestAnimationFrame(tick)
          : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="lp-field-ink ab-hero"
      aria-labelledby="about-hero"
    >
      {/* Two slow gold-and-blue glows and a faint survey grid. Both are
          painted, never animated in layout: the glows move by transform
          only, and the grid does not move at all. */}
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      {/* The arch the whole site is built on, drawn rather than
          photographed, so it can carry the headline instead of competing
          with it. It draws itself once, then stays. */}
      <svg
        className="ab-arc"
        viewBox="0 0 600 400"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M30 400 V190 A270 270 0 0 1 570 190 V400" />
        <path d="M110 400 V210 A190 190 0 0 1 490 210 V400" />
        <path d="M190 400 V230 A110 110 0 0 1 410 230 V400" />
      </svg>

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-6">
          <p className="ab-eyebrow lp-meta" style={{ animationDelay: "80ms" }}>
            <span className="ab-pip" aria-hidden="true" />
            {eyebrow}
          </p>

          <h1 id="about-hero" className="lp-display ab-title mt-4">
            <Words text={title} start={180} />
            <Words
              text={highlight}
              start={180 + title.split(/\s+/).length * 55}
              gold
            />
          </h1>

          <p className="lp-lead lp-soft ab-fade mt-5" style={fade(620)}>
            {subtitle}
          </p>

          <div className="lp-btn-row ab-fade mt-8" style={fade(720)}>
            <button type="button" className="lp-btn" onClick={onBook}>
              Book a consultation
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <Link href="/services" className="lp-btn lp-btn-quiet">
              What we do
            </Link>
          </div>

        </div>

        <div className="col-span-12 lg:col-span-6">
          {/* Two elements, not one, and deliberately so. The entrance fade
              is a filled-forwards animation, and a filled animation wins
              over the element's own `transform` for as long as it is
              applied, so when both lived on one div the parallax silently
              did nothing: the var updated every frame and the fade kept
              overwriting it with translate3d(0,0,0). The entrance owns the
              outer box, the pointer owns the inner one. */}
          <div className="ab-fade" style={fade(520)}>
            <div className="ab-rails">
              {/* The run time grows with the rail, so the cards keep the
                  pace they had at five a rail (46 s and 56 s) instead of
                  speeding up as countries are added. */}
              <Rail items={RAIL_A} dir="fwd" seconds={Math.round(9.2 * Math.max(5, RAIL_A.length))} />
              <Rail items={RAIL_B} dir="rev" seconds={Math.round(11.2 * Math.max(5, RAIL_B.length))} />
            </div>
          </div>
          <p className="lp-small lp-soft ab-fade mt-4" style={fade(900)}>
            Where students go from here. Every card opens that country&rsquo;s
            guide.
          </p>
        </div>
      </div>

      {/* The figures, as the floor of the hero rather than a line of text
          inside the copy. Three cells across the full frame, each number at
          display size over its label, divided by hairlines.

          It was a wrapping sentence under the buttons, where the third item
          dropped to a second line on its own and the numbers were the same
          size as the words around them, so nothing was actually being
          counted. A figure only reads as a figure when it is set as one.

          Counted off the data, never typed: the destinations figure is the
          length of the country list and the services figure is the length
          of the service list, so neither can quietly become a claim nobody
          checks. The third is deliberately not a statistic. */}
      <dl className="ab-strip ab-fade" style={fade(860)}>
        <div className="lp-frame ab-strip-row">
          <div className="ab-stat">
            <dt>Destination countries</dt>
            <dd>{COUNTRIES.length}</dd>
          </div>
          <div className="ab-stat">
            <dt>Services, counselling to visa</dt>
            <dd>{serviceCount}</dd>
          </div>
          <div className="ab-stat">
            <dt>Team on the file, start to finish</dt>
            <dd>One</dd>
          </div>
        </div>
      </dl>
    </section>
  );
}

/** One shape for every delayed fade, so the stagger stays readable above. */
function fade(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` };
}
