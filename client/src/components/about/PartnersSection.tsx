import { ArrowUpRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "./useInView";
import type { FeaturedPartner, Partner, PartnersContent } from "./types";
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
 *                                                                        *
 *  REAL, NAMED PARTNERS (Envenox, bandeasy) live in                      *
 *  about.partners.featured and lead the section as large cards; the     *
 *  rails then drop to one quieter row under the old eyebrow as its own  *
 *  heading. With `featured` empty or absent, the section is exactly the *
 *  two-rail version it was before.                                      *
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

/* ---------------------------------------------------------------------- *
 *  FEATURED PARTNERS                                                     *
 *                                                                        *
 *  The companies the office really works with, from                     *
 *  about.partners.featured. Each card opens on a navy stage where the   *
 *  site's arch is drawn in gold around the partner's logo: the same gate *
 *  the portraits stand in, so a partner reads as part of the house, not *
 *  a sponsor badge. On reveal the card rises, the gate is traced and the *
 *  logo settles into it, and a gold rule draws under the role. On hover  *
 *  the card lifts, its edge turns gold, the rule runs the width of the  *
 *  role and one light passes over the stage. The hidden states are      *
 *  keyed on data-armed inside no-preference, so a reader who asked for  *
 *  less motion gets the finished card.                                  *
 *                                                                        *
 *  All of the motion uses the individual `translate` / `scale`          *
 *  properties, never `transform`, so the rise (on the <li>) and the     *
 *  hover lift (on the card) can never cancel each other.                *
 * ---------------------------------------------------------------------- */

/** "https://www.example.com/x" -> "example.com", for the quiet address
 *  beside the visit button. Anything that is not an absolute web URL: none. */
function hostOf(href?: string): string {
  if (!href || !/^https?:\/\//i.test(href)) return "";
  try {
    return new URL(href).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

function FeaturedCard({ p, index }: { p: FeaturedPartner; index: number }) {
  const view = useInView<HTMLLIElement>(0.2);
  const href = safeHref(p.url);
  /* Navy stage when there is a light logo for it; otherwise a pale stage
     so a dark-ink logo still has contrast. No logo at all: the name is set
     as a wordmark. */
  const onDark = Boolean(p.logoOnDark) || !p.logo;
  const logo = p.logoOnDark || p.logo;
  const n = String(index + 1).padStart(2, "0");
  const titleId = `pf-name-${index}`;
  const host = hostOf(href);
  /* only a plain hex colour reaches the style attribute */
  const accent = /^#[0-9a-f]{3,8}$/i.test(p.brandColor ?? "")
    ? p.brandColor
    : undefined;

  return (
    <li
      ref={view.ref}
      {...view.stateProps}
      className="pf-item"
      style={{ "--pf-i": index } as React.CSSProperties}
    >
      <article className="pf-card" aria-labelledby={titleId}>
        <div
          className="pf-stage"
          data-tone={onDark ? "dark" : "light"}
          style={
            accent
              ? ({ "--pf-accent": accent } as React.CSSProperties)
              : undefined
          }
        >
          <div className="pf-gate">
            <svg
              className="pf-arch"
              viewBox="0 0 200 132"
              aria-hidden="true"
              focusable="false"
            >
              <path className="pf-arch-fill" d="M8 132V96a92 92 0 0 1 184 0v36Z" />
              <path
                className="pf-arch-line"
                pathLength={1}
                d="M8 132V96a92 92 0 0 1 184 0v36"
              />
              <path
                className="pf-arch-echo"
                pathLength={1}
                d="M-4 132V96a104 104 0 0 1 208 0v36"
              />
            </svg>
            <div className="pf-logo-wrap">
              {logo ? (
                /* PNG/JPEG get their AVIF twin; an SVG passes straight
                   through as a plain <img>. */
                <Picture
                  className="pf-logo"
                  src={asset(logo)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="pf-wordmark" aria-hidden="true">
                  {p.name}
                </span>
              )}
            </div>
          </div>
          <span className="pf-num" aria-hidden="true">
            {n}
          </span>
        </div>

        <div className="pf-body">
          <p className="pf-role">
            <span>{p.role}</span>
          </p>
          <h3 id={titleId} className="pf-name">
            {p.name}
          </h3>
          <p className="pf-blurb">{p.blurb}</p>
          {href && (
            <div className="pf-foot">
              <a
                className="lp-btn lp-btn-quiet pf-visit"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Visit {p.name}</span>
                <span className="sr-only"> (opens in a new tab)</span>
                <ArrowUpRight size={18} strokeWidth={2.25} aria-hidden="true" />
              </a>
              {host && (
                <span className="pf-host" aria-hidden="true">
                  {host}
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </li>
  );
}

/* Before any real partner is listed: the two rails, as they always were. */
function ClassicPartners({ content }: { content: PartnersContent }) {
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

/* With real partners, they lead: the title and its line, the cards, and
   then the destinations list, quieter, under its own small heading (the
   old eyebrow, "Where our students study", and the old lead, which were
   always about that list). */
function FeaturedPartners({
  content,
  featured,
}: {
  content: PartnersContent;
  featured: FeaturedPartner[];
}) {
  const view = useInView<HTMLDivElement>(0.3);
  const net = useInView<HTMLDivElement>(0.3);
  const hasList = content.items.length > 0;

  return (
    <section
      className="lp-section pt-sec pt-sec-featured"
      aria-labelledby="partners-title"
      id="partners"
    >
      <div className="lp-frame">
        <div
          ref={view.ref}
          {...view.stateProps}
          className="pf-head ab-stagger"
        >
          <span className="lp-rule" aria-hidden="true" />
          <h2 id="partners-title" className="lp-head pf-title">
            {content.title}
          </h2>
          {content.featuredLead ? (
            <p className="lp-lead lp-soft pf-lead">{content.featuredLead}</p>
          ) : null}
        </div>

        <ul className="pf-grid" data-count={featured.length}>
          {featured.map((p, i) => (
            <FeaturedCard key={`${p.name}-${i}`} p={p} index={i} />
          ))}
        </ul>

        {hasList && (
          <div
            ref={net.ref}
            {...net.stateProps}
            className="pt-net-head ab-stagger"
          >
            <h3 id="partners-net-title" className="pt-net-title">
              {content.eyebrow}
            </h3>
            <p className="pt-net-lead">{content.lead}</p>
          </div>
        )}
      </div>

      {hasList && (
        <div
          className="pt-rails pt-rails-quiet"
          aria-labelledby="partners-net-title"
          role="group"
        >
          <Row items={content.items} offset={0} dir="fwd" seconds={70} />
        </div>
      )}
    </section>
  );
}

/* Two components rather than one with a branch: the saved copy (and with
   it `featured`) arrives after the first paint, and useInView arms once on
   mount. Switching layouts inside one component left the new head and list
   with observers that never attached, so they stayed hidden. A separate
   component per layout mounts its own. */
export default function PartnersSection({
  content,
}: {
  content: PartnersContent;
}) {
  /* `featured` is new: until the saved copy carries it, it is undefined,
     and the section renders exactly as it did before. */
  const featured = (content.featured ?? []).filter(
    (p) => p && typeof p.name === "string" && p.name.trim(),
  );

  return featured.length > 0 ? (
    <FeaturedPartners content={content} featured={featured} />
  ) : (
    <ClassicPartners content={content} />
  );
}
