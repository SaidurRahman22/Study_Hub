import { Link } from "wouter";
import { ArrowDown, ArrowRight, ChevronRight } from "lucide-react";
import Picture from "@/components/Picture";
import WordRise from "@/components/WordRise";
import { usePointerVars } from "@/components/usePointerVars";
import { asset } from "@/lib/asset";
import type { Country } from "@/lib/countries";
import { moneyShort, placeName } from "@/components/destinations/countryFacts";
import "@/styles/country.css";

/* ====================================================================== *
 *  ONE COUNTRY: the opening                                              *
 *                                                                        *
 *  The shared navy hero field. The headline is the search the page       *
 *  answers, "Study in Canada from Bangladesh", with the country in gold. *
 *  The country's own photograph wipes in beside it at its own 16:9 (the  *
 *  file is cut to that, so nothing is cropped again) and drifts a little *
 *  with the pointer. The floor holds the four facts a student scans for *
 *  first, all read from content.countries (see lib/countries.ts).       *
 * ====================================================================== */

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function CountryHero({
  c,
  onBook,
}: {
  c: Country;
  onBook: () => void;
}) {
  const stage = usePointerVars<HTMLDivElement>();
  const name = placeName(c);
  /* The summary runs to four sentences; the hero carries the first and the
     overview below the hero carries all of it. */
  const lead = c.summary.match(/^.+?[.!?](?=\s+[A-Z]|$)/)?.[0] ?? c.summary;

  return (
    <section className="lp-field-ink ab-hero ct-hero" aria-labelledby="country-title">
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-6">
          <nav aria-label="Breadcrumb" className="ct-crumbs ab-fade" style={fade(40)}>
            <ol>
              <li>
                <Link href="/destinations" className="lp-link">
                  Destinations
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} />
              </li>
              <li aria-current="page">{c.name}</li>
            </ol>
          </nav>
          <p className="ab-eyebrow lp-meta mt-6" style={fade(80)}>
            <span className="ab-pip" aria-hidden="true" />
            {c.tagline}
          </p>
          <h1 id="country-title" className="lp-display ab-title ct-title mt-4">
            <WordRise text="Study in" start={180} />
            <WordRise text={name} start={290} gold />
            <WordRise text="from Bangladesh" start={290 + name.split(/\s+/).length * 55} />
          </h1>
          <p className="lp-lead lp-soft ab-fade ct-lead mt-5" style={fade(600)}>
            {lead}
          </p>
          <div className="lp-btn-row ab-fade mt-8" style={fade(700)}>
            <button type="button" className="lp-btn" onClick={onBook}>
              Book a consultation
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a href="#costs" className="lp-btn lp-btn-quiet">
              See the costs
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 mt-10 lg:mt-0">
          <div ref={stage} className="ct-stage">
            <figure className="ct-photo">
              <Picture
                src={asset(c.photo)}
                alt={`A view of ${c.name}`}
                width={1600}
                height={900}
                decoding="async"
                fetchPriority="high"
              />
            </figure>
            <p className="ct-photo-note ab-fade" style={fade(1000)}>
              <span>Capital</span> {c.capital}
            </p>
          </div>
        </div>
      </div>

      <dl className="ab-strip ab-fade ct-strip" style={fade(900)}>
        <div className="lp-frame ab-strip-row">
          <div className="ab-stat">
            <dt>Intakes</dt>
            <dd>{c.intakes}</dd>
          </div>
          <div className="ab-stat">
            <dt>Tuition a year, indicative</dt>
            <dd>
              {moneyShort(c.cost.tuitionLow, c.cost.currency)} to{" "}
              {moneyShort(c.cost.tuitionHigh, c.cost.currency)}
            </dd>
          </div>
          <div className="ab-stat">
            <dt>Living costs a year, indicative</dt>
            <dd>
              {moneyShort(c.cost.livingLow, c.cost.currency)} to{" "}
              {moneyShort(c.cost.livingHigh, c.cost.currency)}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
