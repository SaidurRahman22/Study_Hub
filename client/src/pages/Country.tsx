import { Link, useRoute } from "wouter";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import Picture from "@/components/Picture";
import { useCms } from "@/contexts/CmsContext";
import { useConsultation } from "@/components/ConsultationDialog";
import { Reveal, ScrollProgress } from "@/components/Reveal";
import { countWord, getCountry, useCountries } from "@/lib/countries";
import { asset } from "@/lib/asset";
import { whatsappHref } from "@/lib/phone";
import { placeName } from "@/components/destinations/countryFacts";
import CountryHero from "@/components/country/CountryHero";
import {
  CostSection,
  IntakeSection,
  LifeSection,
  UniversitySection,
  VisaSection,
} from "@/components/country/CountrySections";
import { useActiveSection } from "@/components/country/useActiveSection";
import "@/styles/country.css";

/* ====================================================================== *
 *  ONE COUNTRY (the template for all ten)                                *
 *                                                                        *
 *  Rebuilt 2026-11-27 as a guide someone can scan: the navy hero with    *
 *  the search it answers as its headline ("Study in Canada from          *
 *  Bangladesh"), then a reading column with an "On this page" list that  *
 *  follows the reader on a desktop, and the sections in the order a      *
 *  student decides: cost, intakes, universities, the visa, daily life,   *
 *  and the next step.                                                    *
 *                                                                        *
 *  Every figure is indicative and every fact comes from content.countries*
 *  (checked against official sources; last reviewed November 2026).     *
 * ====================================================================== */

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "costs", label: "Costs" },
  { id: "intakes", label: "Intakes and the degree" },
  { id: "universities", label: "Universities" },
  { id: "visa", label: "Visa and work rights" },
  { id: "life", label: "Student life" },
  { id: "next", label: "Your next step" },
];

export default function Country() {
  const [, params] = useRoute("/destinations/:slug");
  const { open: openConsultation } = useConsultation();
  const { content } = useCms();
  const COUNTRIES = useCountries();
  const page = content.countryPage;
  const country = params?.slug ? getCountry(params.slug, COUNTRIES) : undefined;
  const active = useActiveSection(TOC.map((t) => t.id));

  if (!country) {
    return (
      <div className="lp">
        <section className="lp-section">
          <div className="lp-frame">
            <h1 className="lp-head">We do not have a page for that country</h1>
            <p className="lp-body lp-soft mt-4 max-w-[52ch]">
              The address may be out of date. Every destination we file for is
              on the destinations page.
            </p>
            <Link href="/destinations" className="lp-btn mt-7 inline-flex">
              <ArrowLeft size={17} aria-hidden="true" />
              All destinations
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const c = country;
  const name = placeName(c);
  const at = COUNTRIES.findIndex((x) => x.slug === c.slug);
  const others = [1, 2, 3, 4]
    .filter((n) => n < COUNTRIES.length)
    .map((n) => COUNTRIES[(at + n) % COUNTRIES.length]);
  const book = () => openConsultation(`Country: ${c.name}`);
  /** "{country}" in the template copy is this country's name. */
  const fill = (text: string) => text.replaceAll("{country}", name);

  return (
    <div className="lp">
      <ScrollProgress />

      <CountryHero c={c} onBook={book} />

      <div className="lp-frame lp-grid ct-body">
        {/* ---- on this page ---- */}
        <aside className="col-span-12 lg:col-span-3" aria-label="On this page">
          <nav className="ct-toc">
            <p className="ct-toc-k">On this page</p>
            <ol>
              {TOC.map((t) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    aria-current={active === t.id ? "location" : undefined}
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
            <button type="button" className="lp-btn ct-toc-cta" onClick={book}>
              Ask about {name}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </nav>
        </aside>

        {/* ---- the guide ---- */}
        <div className="col-span-12 lg:col-span-9 lg:pl-8 ct-main">
          <section id="overview" className="ct-sec" aria-labelledby="ct-overview">
            <p className="lp-meta">Overview</p>
            <h2 id="ct-overview" className="lp-head mt-3">
              Studying in {name} at a glance
            </h2>
            <p className="lp-lead ct-measure mt-5">{c.summary}</p>
            <dl className="ct-glance mt-8">
              <div>
                <dt>Capital</dt>
                <dd>{c.capital}</dd>
              </div>
              <div>
                <dt>Taught in</dt>
                <dd>{c.language}</dd>
              </div>
              <div>
                <dt>Intakes</dt>
                <dd>{c.intakes}</dd>
              </div>
              <div>
                <dt>Fees quoted in</dt>
                <dd>{c.cost.currency}</dd>
              </div>
            </dl>
          </section>
          <CostSection c={c} />
          <IntakeSection c={c} />
          <UniversitySection c={c} note={page.universitiesNote} />
          <VisaSection c={c} note={page.visaNote} />
          <LifeSection c={c} />

          <section id="next" className="ct-sec" aria-labelledby="ct-next">
            <p className="lp-meta">Your next step</p>
            <h2 id="ct-next" className="lp-head mt-3">
              Start your application to {name}
            </h2>
            <ol className="ct-steps mt-8">
              {page.nextSteps.map((s, i) => (
                <li key={i}>
                  <span className="ct-step-n" aria-hidden="true" />
                  <h3>{fill(s.title)}</h3>
                  <p>{fill(s.body)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {/* ---- close ---- */}
      <section className="lp-field-gold" aria-labelledby="country-cta">
        <div className="lp-frame flex flex-wrap items-center justify-between gap-6 py-14">
          <div>
            <Reveal as="h2" id="country-cta" className="lp-head" y={14}>
              {fill(page.ctaTitle)}
            </Reveal>
            <Reveal as="p" className="lp-body mt-3 max-w-[52ch]" delay={70}>
              {fill(page.ctaSubtitle)}
            </Reveal>
          </div>
          <Reveal delay={130}>
            <div className="lp-btn-row">
              <button type="button" className="lp-btn" onClick={book}>
                Book a consultation
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a
                href={whatsappHref(
                  content.global.whatsapp,
                  `Hello! I would like to study in ${name}. Can you help?`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-btn lp-btn-quiet"
              >
                <MessageCircle size={17} aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- other destinations ---- */}
      <section className="lp-section" aria-labelledby="others-title">
        <div className="lp-frame">
          <div className="ct-others-head">
            <Reveal as="h2" id="others-title" className="lp-head" y={12}>
              Other study destinations
            </Reveal>
            <Reveal delay={60}>
              <Link href="/destinations" className="lp-link inline-flex items-center gap-2 font-semibold">
                Compare all {countWord(COUNTRIES.length)}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
          <ul className="ct-others mt-8">
            {others.map((o, i) => (
              <Reveal as="li" key={o.slug} delay={i * 60} y={14}>
                <Link href={`/destinations/${o.slug}`} className="ct-other">
                  <span className="ct-other-photo">
                    <Picture
                      src={asset(o.cardPhoto)}
                      alt=""
                      width={440}
                      height={550}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="ct-other-tag">
                    <span className="ct-other-name">Study in {placeName(o)}</span>
                    <span className="ct-other-line">{o.tagline}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
