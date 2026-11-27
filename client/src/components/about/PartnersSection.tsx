import { useInView } from "./useInView";
import type { Partner, PartnersContent } from "./types";
import { asset } from "@/lib/asset";
import { safeHref } from "@/lib/safe-url";
import "@/styles/about-sections.css";

/* ====================================================================== *
 *  OUR PARTNERS                                                          *
 *                                                                        *
 *  Two rails of partner marks running in opposite directions, the same   *
 *  device the hero uses for destinations, turned on its side, so the     *
 *  page opens and closes its first act with one gesture.                 *
 *                                                                        *
 *  WHAT IS HERE NOW, AND WHY: until the client supplies the real list,   *
 *  each tile is a drawn crest with a country, never a real university's  *
 *  name or logo. Putting a named institution under "Our partners" is a   *
 *  claim of a relationship; if it is not true it misleads every student  *
 *  who reads it, and it uses that institution's mark without leave. The  *
 *  same rule is written at the top of lib/countries.ts.                  *
 *                                                                        *
 *  To add a real partner: in site-content.json under about.partners,     *
 *  set `name`, `country`, and `logo` (a path under /images/partners/;    *
 *  SVG or a transparent PNG), and optionally `url`. A tile with a logo   *
 *  shows the logo; one without draws the crest from `mark`.              *
 * ====================================================================== */

function Crest({ mark, variant }: { mark: string; variant: number }) {
  return (
    <svg
      className="pt-crest"
      viewBox="0 0 64 72"
      aria-hidden="true"
      focusable="false"
    >
      {variant % 2 === 0 ? (
        /* the arch, the site's own gate */
        <path d="M6 70V30a26 26 0 0 1 52 0v40Z" />
      ) : (
        /* a shield */
        <path d="M32 2 60 12v22c0 18-12 30-28 36C16 64 4 52 4 34V12Z" />
      )}
      <text x="32" y={variant % 2 === 0 ? 50 : 42} textAnchor="middle">
        {mark}
      </text>
    </svg>
  );
}

function Tile({
  p,
  variant,
  ghost,
}: {
  p: Partner;
  variant: number;
  ghost: boolean;
}) {
  const inner = (
    <>
      {p.logo ? (
        <img
          className="pt-logo"
          src={asset(p.logo)}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ) : (
        <Crest mark={p.mark} variant={variant} />
      )}
      <span className="pt-text">
        <span className="pt-name">{p.name}</span>
        <span className="pt-country">{p.country}</span>
      </span>
    </>
  );

  /* The second pass exists only for the loop to wrap into, so it is hidden
     from assistive tech and from the tab order. */
  if (ghost) {
    return (
      <li className="pt-tile" aria-hidden="true">
        {inner}
      </li>
    );
  }

  return (
    <li className="pt-tile">
      {p.url ? (
        <a
          className="pt-tile-link"
          href={safeHref(p.url)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${p.name}, ${p.country} (opens in a new tab)`}
        >
          {inner}
        </a>
      ) : (
        inner
      )}
    </li>
  );
}

function Row({
  items,
  offset,
  dir,
  seconds,
}: {
  items: Partner[];
  offset: number;
  dir: "fwd" | "rev";
  seconds: number;
}) {
  return (
    <div className="pt-rail">
      <ul
        className="pt-track"
        data-dir={dir}
        style={{ "--pt-run": `${seconds}s` } as React.CSSProperties}
      >
        {[0, 1].map((pass) =>
          items.map((p, i) => (
            <Tile
              key={`${pass}-${i}-${p.name}-${p.country}`}
              p={p}
              variant={i + offset}
              ghost={pass === 1}
            />
          )),
        )}
      </ul>
    </div>
  );
}

export default function PartnersSection({
  content,
}: {
  content: PartnersContent;
}) {
  const view = useInView<HTMLDivElement>(0.3);
  const a = content.items.filter((_, i) => i % 2 === 0);
  const b = content.items.filter((_, i) => i % 2 === 1);

  return (
    <section
      className="lp-section pt-sec"
      aria-labelledby="partners-title"
      id="partners"
    >
      <div className="lp-frame">
        <div
          ref={view.ref}
          {...view.stateProps}
          className="pt-head ab-stagger"
        >
          <p className="lp-meta">{content.eyebrow}</p>
          <h2 id="partners-title" className="lp-head mt-2">
            {content.title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{content.lead}</p>
        </div>
      </div>

      <div className="pt-rails" aria-label={content.title} role="group">
        <Row items={a} offset={0} dir="fwd" seconds={48} />
        <Row items={b} offset={1} dir="rev" seconds={56} />
      </div>
    </section>
  );
}
