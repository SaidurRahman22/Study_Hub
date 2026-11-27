import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, RotateCcw } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { useCms } from "@/contexts/CmsContext";
import { useCountries } from "@/lib/countries";
import { asset } from "@/lib/asset";
import { MONTHS, intakeMonths, placeName, range, teachesInEnglish } from "./countryFacts";
import "@/styles/destinations.css";

/* ====================================================================== *
 *  DESTINATIONS: find a country                                          *
 *                                                                        *
 *  Two questions a student can actually answer on day one: when do I    *
 *  want to start, and do I want to be taught in English. Both filters    *
 *  read only fields lib/countries.ts already has (`intakes`, `language`).*
 *  Every option is on screen at once (a grid, never a sideways          *
 *  scroller), each month shows how many countries take students then,  *
 *  and a month nobody starts in is shown but disabled, so the gap is    *
 *  information rather than a dead end.                                  *
 *                                                                        *
 *  Cost is shown on each card in the country's own currency. It is not  *
 *  a filter: the bands are in nine currencies, and ranking them would   *
 *  need exchange rates this data does not carry.                        *
 * ====================================================================== */

type Lang = "any" | "english" | "local";

const LANGS: { key: Lang; label: string }[] = [
  { key: "any", label: "Any language" },
  { key: "english", label: "English is a main teaching language" },
  { key: "local", label: "Mostly taught in the local language" },
];

export default function DestinationFinder() {
  const { content } = useCms();
  const copy = content.destinationsPage.finder;
  const countries = useCountries();
  const ROWS = useMemo(
    () =>
      countries.map((c) => ({
        c,
        months: intakeMonths(c),
        english: teachesInEnglish(c),
      })),
    [countries],
  );
  const [month, setMonth] = useState<number | null>(null);
  const [lang, setLang] = useState<Lang>("any");
  const view = useInView<HTMLDivElement>(0.1);

  const byLang = (r: (typeof ROWS)[number]) =>
    lang === "any" || (lang === "english" ? r.english : !r.english);

  const shown = ROWS.filter((r) => byLang(r) && (month === null || r.months.includes(month)));

  /* how many countries each month would show, under the current language */
  const counts = MONTHS.map((_, i) => ROWS.filter((r) => byLang(r) && r.months.includes(i)).length);
  const filtered = month !== null || lang !== "any";

  return (
    <section className="lp-section" id="find" aria-labelledby="dest-find">
      <div ref={view.ref} {...view.stateProps} className="lp-frame">
        <div className="ds-head">
          <p className="lp-meta">Find your country</p>
          <h2 id="dest-find" className="lp-head mt-3">
            {copy.title}
          </h2>
          <p className="lp-body lp-soft mt-4">{copy.lead}</p>
        </div>

        <div className="ds-filters mt-10">
          <fieldset className="ds-fieldset">
            <legend className="ds-legend">When do you want to start?</legend>
            <div className="ds-months">
              <button
                type="button"
                className="ds-month ds-month-any"
                aria-pressed={month === null}
                onClick={() => setMonth(null)}
              >
                Any month
              </button>
              {MONTHS.map((m, i) => (
                <button
                  key={m}
                  type="button"
                  className="ds-month"
                  aria-pressed={month === i}
                  disabled={counts[i] === 0 && month !== i}
                  onClick={() => setMonth(month === i ? null : i)}
                  aria-label={`${m}: ${counts[i]} ${counts[i] === 1 ? "country" : "countries"}`}
                >
                  <span className="ds-month-name">{m.slice(0, 3)}</span>
                  <span className="ds-month-n">{counts[i]}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="ds-fieldset">
            <legend className="ds-legend">How do you want to be taught?</legend>
            <div className="ds-langs">
              {LANGS.map((l) => (
                <button
                  key={l.key}
                  type="button"
                  className="ds-lang"
                  aria-pressed={lang === l.key}
                  onClick={() => setLang(l.key)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="ds-result-bar mt-8">
          <p className="ds-result-n" aria-live="polite">
            Showing <strong>{shown.length}</strong> of {ROWS.length} countries
            {month !== null && <> with a {MONTHS[month]} intake</>}
            {lang !== "any" && (
              <> {lang === "english" ? "taught mainly in English" : "taught mainly in the local language"}</>
            )}
          </p>
          {filtered && (
            <button
              type="button"
              className="ds-reset"
              onClick={() => {
                setMonth(null);
                setLang("any");
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <p className="ds-empty mt-6">
            No country on the list starts in {month !== null ? MONTHS[month] : "that month"} with
            that teaching language. Try a neighbouring month, or ask us about it.
          </p>
        ) : (
          <ul className="ds-grid mt-6">
            {shown.map(({ c, months }, i) => (
              <li key={c.slug} style={{ "--i": i } as React.CSSProperties}>
                <Link href={`/destinations/${c.slug}`} className="ds-card">
                  <span className="ds-card-photo">
                    <Picture
                      src={asset(c.cardPhoto)}
                      alt=""
                      width={440}
                      height={550}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <div className="ds-card-body">
                    <h3 className="ds-card-name">Study in {placeName(c)}</h3>
                    <span className="ds-card-line">{c.tagline}</span>
                    <span className="ds-card-months" aria-label={`Intakes: ${c.intakes}`}>
                      {months.map((m) => (
                        <span key={m} data-on={m === month ? "true" : undefined}>
                          {MONTHS[m].slice(0, 3)}
                        </span>
                      ))}
                    </span>
                    <span className="ds-card-fee">
                      Tuition {range(c.cost.tuitionLow, c.cost.tuitionHigh, c.cost.currency, true)} a year
                    </span>
                    <span className="ds-card-more">
                      Read the guide
                      <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="lp-small lp-soft mt-6 max-w-[70ch]">{copy.disclaimer}</p>
      </div>
    </section>
  );
}
