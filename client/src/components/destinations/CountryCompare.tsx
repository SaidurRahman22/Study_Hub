import { useId, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowLeftRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { useCms } from "@/contexts/CmsContext";
import { countWord, useCountries, type Country } from "@/lib/countries";
import { asset } from "@/lib/asset";
import { placeName, range } from "./countryFacts";
import "@/styles/destinations.css";

/* ====================================================================== *
 *  DESTINATIONS: two countries side by side                              *
 *                                                                        *
 *  The question after "which countries start in September" is usually  *
 *  "Canada or the UK?". Two native selects (keyboard, screen reader and *
 *  phone pickers for free), one swap button, and the facts the guides   *
 *  hold, row by row. Each value carries its country's name for a screen *
 *  reader, so "Intakes: January and September" is never ambiguous.      *
 * ====================================================================== */

type Row = { label: string; get: (c: Country) => string };

const ROWS: Row[] = [
  { label: "Known for", get: (c) => c.tagline },
  { label: "Taught in", get: (c) => c.language },
  { label: "Intakes", get: (c) => c.intakes },
  {
    label: "Tuition a year",
    get: (c) => range(c.cost.tuitionLow, c.cost.tuitionHigh, c.cost.currency),
  },
  {
    label: "Living costs a year",
    get: (c) => range(c.cost.livingLow, c.cost.livingHigh, c.cost.currency),
  },
  { label: "Capital", get: (c) => c.capital },
];

export default function CountryCompare() {
  const uid = useId();
  const [a, setA] = useState("canada");
  const [b, setB] = useState("united-kingdom");
  const view = useInView<HTMLDivElement>(0.15);
  const { content } = useCms();
  const copy = content.destinationsPage.compare;
  const COUNTRIES = useCountries();
  const A = COUNTRIES.find((c) => c.slug === a) ?? COUNTRIES[0];
  const B = COUNTRIES.find((c) => c.slug === b) ?? COUNTRIES[1] ?? COUNTRIES[0];

  const picker = (id: string, value: string, set: (v: string) => void, other: string, n: string) => (
    <div className="dc-pick">
      <label htmlFor={id} className="dc-pick-label">
        {n}
      </label>
      <select id={id} className="dc-select" value={value} onChange={(e) => set(e.target.value)}>
        {/* A-Z: sixteen in the admin's order is a list to read, not scan. */}
        {[...COUNTRIES].sort((x, y) => x.name.localeCompare(y.name)).map((c) => (
          <option key={c.slug} value={c.slug} disabled={c.slug === other}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <section className="lp-section lp-field-step" aria-labelledby="dest-compare">
      <div ref={view.ref} {...view.stateProps} className="lp-frame">
        <div className="ds-head">
          <p className="lp-meta">Side by side</p>
          <h2 id="dest-compare" className="lp-head mt-3">
            {copy.title}
          </h2>
          <p className="lp-body lp-soft mt-4">
            {copy.lead.replaceAll("{count}", countWord(COUNTRIES.length))}
          </p>
        </div>

        <div className="dc mt-10">
          <div className="dc-pickers">
            {picker(`${uid}-a`, a, setA, b, "First country")}
            <button
              type="button"
              className="dc-swap"
              onClick={() => {
                setA(b);
                setB(a);
              }}
              aria-label="Swap the two countries"
            >
              <ArrowLeftRight size={18} aria-hidden="true" />
            </button>
            {picker(`${uid}-b`, b, setB, a, "Second country")}
          </div>

          <div className="dc-heads" aria-hidden="true">
            {[A, B].map((c) => (
              <div key={c.slug} className="dc-head">
                <span className="dc-head-photo">
                  <Picture
                    key={c.slug}
                    src={asset(c.photo)}
                    alt=""
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="dc-head-name">{c.name}</span>
              </div>
            ))}
          </div>

          <dl className="dc-rows">
            {ROWS.map((r) => (
              <div className="dc-row" key={r.label}>
                <dt>{r.label}</dt>
                {[A, B].map((c) => (
                  <dd key={c.slug + r.label}>
                    <span className="sr-only">{c.name}: </span>
                    {r.get(c)}
                  </dd>
                ))}
              </div>
            ))}
          </dl>

          <div className="lp-btn-row dc-links">
            {[A, B].map((c) => (
              <Link key={c.slug} href={`/destinations/${c.slug}`} className="lp-btn lp-btn-quiet dc-link">
                Study in {placeName(c)}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
