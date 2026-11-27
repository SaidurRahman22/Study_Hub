import { Link } from "wouter";
import { ArrowDown, ArrowRight } from "lucide-react";
import Picture from "@/components/Picture";
import WordRise from "@/components/WordRise";
import { usePointerVars } from "@/components/usePointerVars";
import { useCountries } from "@/lib/countries";
import { asset } from "@/lib/asset";
import { intakeMonths, placeName } from "./countryFacts";
import "@/styles/destinations.css";

/* ====================================================================== *
 *  DESTINATIONS: the opening                                             *
 *                                                                        *
 *  The navy hero field shared with About, Contact and Services. The      *
 *  picture is the subject itself: six of the ten countries as tall       *
 *  postcards in three staggered columns, each one a link to its guide,  *
 *  rising into place and drifting apart with the pointer (columns move  *
 *  by `translate`, tiles rise by `transform`, so neither fights the      *
 *  other). The figures strip is counted off lib/countries.ts.           *
 * ====================================================================== */

const MOSAIC = [
  ["canada", "united-kingdom"],
  ["japan", "australia"],
  ["italy", "malta"],
];

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function DestinationsHero({
  title,
  highlight,
  subtitle,
  onBook,
}: {
  title: string;
  highlight: string;
  subtitle: string;
  onBook: () => void;
}) {
  const stage = usePointerVars<HTMLDivElement>();
  const COUNTRIES = useCountries();
  const months = new Set(COUNTRIES.flatMap(intakeMonths)).size;
  const unis = COUNTRIES.reduce((n, c) => n + c.universities.length, 0);
  const byslug = new Map(COUNTRIES.map((c) => [c.slug, c]));

  return (
    <section className="lp-field-ink ab-hero ds-hero" aria-labelledby="dest-hero">
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-6">
          <p className="ab-eyebrow lp-meta" style={fade(80)}>
            <span className="ab-pip" aria-hidden="true" />
            Study destinations
          </p>
          <h1 id="dest-hero" className="lp-display ab-title mt-4">
            <WordRise text={title} start={180} />
            <WordRise text={highlight} start={180 + title.split(/\s+/).length * 55} gold />
          </h1>
          <p className="lp-lead lp-soft ab-fade mt-5 max-w-[46ch]" style={fade(600)}>
            {subtitle}
          </p>
          <div className="lp-btn-row ab-fade mt-8" style={fade(700)}>
            <a href="#find" className="lp-btn">
              Find your country
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <button type="button" className="lp-btn lp-btn-quiet" onClick={onBook}>
              Book a consultation
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 mt-10 lg:mt-0">
          <div ref={stage} className="ds-mosaic">
            {MOSAIC.map((col, ci) => (
              <div key={ci} className="ds-col" style={{ "--d": ci } as React.CSSProperties}>
                {col.map((slug, ri) => {
                  const c = byslug.get(slug);
                  if (!c) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/destinations/${slug}`}
                      className="ds-tile"
                      style={{ "--i": ci * 2 + ri } as React.CSSProperties}
                    >
                      <span className="ds-tile-photo">
                        <Picture
                          src={asset(c.cardPhoto)}
                          alt=""
                          width={440}
                          height={550}
                          decoding="async"
                        />
                      </span>
                      <span className="ds-tile-tag">
                        Study in {placeName(c)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <dl className="ab-strip ab-fade" style={fade(900)}>
        <div className="lp-frame ab-strip-row">
          <div className="ab-stat">
            <dt>Countries, each with its own guide</dt>
            <dd>{COUNTRIES.length}</dd>
          </div>
          <div className="ab-stat">
            <dt>Months of the year with an intake</dt>
            <dd>{months}</dd>
          </div>
          <div className="ab-stat">
            <dt>Universities described in the guides</dt>
            <dd>{unis}</dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
