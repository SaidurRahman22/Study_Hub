import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, CalendarDays, Languages } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { useCountries } from "@/lib/countries";
import { placeName } from "@/components/destinations/countryFacts";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: where students go                                               *
 *                                                                        *
 *  An index, not a wall of equal cards. On a desktop the countries       *
 *  (sixteen now) are a numbered list and the picture beside it follows   *
 *  whichever one you point at or tab to, with that country's line, its   *
 *  language and its intakes. On a phone there is no hover to follow, so  *
 *  each row carries its own small picture instead, and every country is  *
 *  visible at once (never a sideways-scrolling strip).                   *
 *                                                                        *
 *  Everything shown is read from lib/countries.ts, the same data the     *
 *  destination guides use, so the count and the intakes cannot drift.    *
 * ====================================================================== */

export default function DestinationIndex({
  title,
  lead,
}: {
  title: string;
  lead: string;
}) {
  const COUNTRIES = useCountries();
  const [active, setActive] = useState(0);
  const head = useInView<HTMLDivElement>(0.3);
  const list = useInView<HTMLOListElement>(0.1);
  const c = COUNTRIES[active];

  return (
    <section
      id="countries"
      className="lp-section lp-field-step hm-dest"
      aria-labelledby="countries-title"
    >
      <div className="lp-frame">
        <div ref={head.ref} {...head.stateProps} className="ab-stagger hm-head">
          <p className="lp-meta">Destinations</p>
          <h2 id="countries-title" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{lead}</p>
        </div>

        <div className="hm-dest-grid">
          <ol
            ref={list.ref}
            {...list.stateProps}
            className="hm-dest-list"
            aria-label={`${COUNTRIES.length} study destinations`}
          >
            {COUNTRIES.map((country, i) => (
              <li
                key={country.slug}
                style={{ "--i": i } as React.CSSProperties}
              >
                <Link
                  href={`/destinations/${country.slug}`}
                  className="hm-dest-row"
                  data-active={i === active ? "true" : undefined}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="hm-dest-thumb" aria-hidden="true">
                    <Picture
                      src={asset(country.cardPhoto)}
                      alt=""
                      width={440}
                      height={550}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="hm-dest-n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="hm-dest-text">
                    <span className="hm-dest-name">
                      Study in {placeName(country)}
                    </span>
                    <span className="hm-dest-intake">
                      Intakes: {country.intakes}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="hm-dest-arrow"
                    size={18}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ol>

          {/* Decorative on purpose: everything in the preview is also in
              the row it belongs to, or one click away in the guide. */}
          <div className="hm-dest-preview" aria-hidden="true">
            <div className="hm-dest-frame">
              <span key={c.slug} className="hm-dest-photo">
                <Picture
                  src={asset(`/images/home/dest/${c.slug}.jpg`)}
                  alt=""
                  width={1120}
                  height={840}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="hm-dest-count">
                {String(active + 1).padStart(2, "0")}
                <span> / {String(COUNTRIES.length).padStart(2, "0")}</span>
              </span>
            </div>
            <div key={`${c.slug}-card`} className="hm-dest-card">
              <p className="hm-dest-card-name">{c.name}</p>
              <p className="hm-dest-card-line">{c.tagline}</p>
              <p className="hm-dest-card-facts">
                <span>
                  <Languages size={15} />
                  {c.language}
                </span>
                <span>
                  <CalendarDays size={15} />
                  {c.intakes}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="hm-after">
          <p className="lp-body lp-soft">
            Each guide covers entry requirements, costs, intakes and visa
            rules, checked against official sources.
          </p>
          <Link href="/destinations" className="lp-btn lp-btn-quiet">
            Compare all {COUNTRIES.length} destinations
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
