import { Link } from "wouter";
import { Building2, Check, MapPin } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import type { Country } from "@/lib/countries";
import { MONTHS, intakeMonths, money, placeName } from "@/components/destinations/countryFacts";
import "@/styles/country.css";

/* ====================================================================== *
 *  ONE COUNTRY: the guide's sections                                     *
 *                                                                        *
 *  Every word and figure is read from content.countries. What this file  *
 *  adds is shape: the cost bands drawn to one scale, the intake months  *
 *  on a calendar, the visa rules as a reference list. Each section has  *
 *  an h2 that names the country, because that is what someone typed    *
 *  into a search box to get here.                                       *
 * ====================================================================== */

/* --- costs ---------------------------------------------------------------- */

export function CostSection({ c }: { c: Country }) {
  const view = useInView<HTMLDivElement>(0.25);
  const k = c.cost;
  const totalLow = k.tuitionLow + k.livingLow;
  const totalHigh = k.tuitionHigh + k.livingHigh;
  const max = totalHigh;
  const bars = [
    { label: "Tuition a year", lo: k.tuitionLow, hi: k.tuitionHigh },
    { label: "Living costs a year", lo: k.livingLow, hi: k.livingHigh },
    { label: "Both together", lo: totalLow, hi: totalHigh, total: true },
  ];

  return (
    <section id="costs" className="ct-sec" aria-labelledby="ct-costs">
      <p className="lp-meta">Costs</p>
      <h2 id="ct-costs" className="lp-head mt-3">
        What it costs to study in {placeName(c)}
      </h2>
      <p className="lp-body lp-soft mt-4">
        Indicative bands for one year of undergraduate study, in {k.currency}.
        They are not quotations.
      </p>

      <div ref={view.ref} {...view.stateProps} className="ct-costs mt-8">
        {bars.map((b, i) => (
          <div key={b.label} className={`ct-cost${b.total ? " ct-cost-total" : ""}`}>
            <div className="ct-cost-top">
              <span className="ct-cost-label">{b.label}</span>
              <span className="ct-cost-fig">
                {money(b.lo, k.currency)} to {money(b.hi, k.currency)}
              </span>
            </div>
            <div className="ct-track" aria-hidden="true">
              <span
                className="ct-fill"
                style={
                  {
                    "--lo": `${(b.lo / max) * 100}%`,
                    "--w": `${((b.hi - b.lo) / max) * 100}%`,
                    "--i": i,
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
        ))}
        <p className="ct-scale" aria-hidden="true">
          <span>0</span>
          <span>{money(max, k.currency)}</span>
        </p>
      </div>

      <div className="ct-note mt-6">
        <p className="ct-note-k">Read this before you budget</p>
        <p className="lp-body mt-2">{k.note}</p>
      </div>
    </section>
  );
}

/* --- intakes and the degree ------------------------------------------------ */

export function IntakeSection({ c }: { c: Country }) {
  const view = useInView<HTMLDivElement>(0.3);
  const on = new Set(intakeMonths(c));
  return (
    <section id="intakes" className="ct-sec" aria-labelledby="ct-intakes">
      <p className="lp-meta">Intakes</p>
      <h2 id="ct-intakes" className="lp-head mt-3">
        Intakes and how a degree in {placeName(c)} works
      </h2>
      <p className="lp-body lp-soft mt-4">
        Students start in {c.intakes}. Teaching is in {c.language}.
      </p>

      <div ref={view.ref} {...view.stateProps}>
        <ol className="ct-months mt-8" aria-label={`Intake months in ${c.name}`}>
          {MONTHS.map((m, i) => (
            <li
              key={m}
              data-on={on.has(i) ? "true" : undefined}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="ct-month-name">{m.slice(0, 3)}</span>
              {on.has(i) ? (
                <span className="ct-month-tag">Intake</span>
              ) : (
                <span className="sr-only">no main intake</span>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="ct-two mt-8">
        <div className="ct-card">
          <h3 className="ct-card-title">How the education system works</h3>
          <p className="lp-body lp-soft mt-3">{c.educationSystem}</p>
        </div>
        <div className="ct-card">
          <h3 className="ct-card-title">Language of teaching</h3>
          <p className="lp-body lp-soft mt-3">{c.language}.</p>
          <p className="lp-small lp-soft mt-4">
            Most universities ask for an English test such as IELTS for
            English-taught courses. See{" "}
            <Link href="/ielts" className="lp-link font-semibold">
              IELTS preparation at Speakeasy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

/* --- universities ----------------------------------------------------------- */

export function UniversitySection({ c, note }: { c: Country; note: string }) {
  const view = useInView<HTMLUListElement>(0.15);
  return (
    <section id="universities" className="ct-sec" aria-labelledby="ct-unis">
      <p className="lp-meta">Universities</p>
      <h2 id="ct-unis" className="lp-head mt-3">
        Universities in {placeName(c)} students ask about
      </h2>
      <p className="lp-body lp-soft mt-4">
        A few of the institutions that come up most often. Which one fits
        depends on your results, your subject and your budget, and that is what
        the counselling session is for.
      </p>
      <ul ref={view.ref} {...view.stateProps} className="ct-unis mt-8">
        {c.universities.map((u, i) => (
          <li key={u.name} style={{ "--i": i } as React.CSSProperties}>
            <span className="ct-uni-icon" aria-hidden="true">
              <Building2 size={20} />
            </span>
            <h3 className="ct-uni-name">{u.name}</h3>
            <p className="ct-uni-city">
              <MapPin size={14} aria-hidden="true" />
              {u.city}
            </p>
            {u.note && <p className="ct-uni-note">{u.note}</p>}
          </li>
        ))}
      </ul>
      <p className="lp-small lp-soft mt-5">{note}</p>
    </section>
  );
}

/* --- visa, work and staying on ----------------------------------------------- */

export function VisaSection({ c, note }: { c: Country; note: string }) {
  const view = useInView<HTMLOListElement>(0.15);
  return (
    <section id="visa" className="ct-sec" aria-labelledby="ct-visa">
      <p className="lp-meta">Visa and work</p>
      <h2 id="ct-visa" className="lp-head mt-3">
        Student visa, work rights and staying on in {placeName(c)}
      </h2>
      <p className="lp-body lp-soft mt-4">{note}</p>
      <ol ref={view.ref} {...view.stateProps} className="ct-rules mt-8">
        {c.opportunities.map((o, i) => (
          <li key={o} style={{ "--i": i } as React.CSSProperties}>
            <span className="ct-rule-mark" aria-hidden="true" />
            <p className="lp-body">{o}</p>
          </li>
        ))}
      </ol>
      <div className="ct-card ct-card-ink mt-6">
        <h3 className="ct-card-title">Where graduates find work</h3>
        <p className="lp-body mt-3">{c.economy}</p>
      </div>
    </section>
  );
}

/* --- life --------------------------------------------------------------------- */

export function LifeSection({ c }: { c: Country }) {
  const view = useInView<HTMLUListElement>(0.2);
  return (
    <section id="life" className="ct-sec" aria-labelledby="ct-life">
      <p className="lp-meta">Student life</p>
      <h2 id="ct-life" className="lp-head mt-3">
        Life in {placeName(c)} as a student
      </h2>
      <p className="lp-body lp-soft mt-4 ct-measure">{c.culture}</p>

      <h3 className="ct-sub mt-10">Why students choose {placeName(c)}</h3>
      <ul ref={view.ref} {...view.stateProps} className="ct-benefits mt-5">
        {c.benefits.map((b, i) => (
          <li key={b} style={{ "--i": i } as React.CSSProperties}>
            <span className="ct-benefit-tick" aria-hidden="true">
              <Check size={14} strokeWidth={3} />
            </span>
            <p>{b}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
