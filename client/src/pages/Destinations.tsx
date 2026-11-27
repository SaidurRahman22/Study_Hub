import { ArrowRight, Briefcase, Globe2, Users } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { useConsultation } from "@/components/ConsultationDialog";
import { Reveal, ScrollProgress } from "@/components/Reveal";
import { useInView } from "@/components/about/useInView";
import DestinationsHero from "@/components/destinations/DestinationsHero";
import DestinationFinder from "@/components/destinations/DestinationFinder";
import CountryCompare from "@/components/destinations/CountryCompare";
import "@/styles/about-sections.css";
import "@/styles/destinations.css";

/* ====================================================================== *
 *  DESTINATIONS                                                          *
 *                                                                        *
 *  Rebuilt 2026-11-27 in the language of About, Contact and Services.   *
 *  The page is a tool for choosing, in the order a student narrows down:*
 *    1. the hero: six of the ten as postcards, each a link to its guide;*
 *    2. the finder: filter by start month and teaching language;        *
 *    3. the comparison: any two countries, row by row;                  *
 *    4. why study abroad at all (CMS), and a closing band.              *
 *                                                                        *
 *  Every country fact is read from content.countries, never typed here, *
 *  and every figure is shown in the country's own currency.             *
 * ====================================================================== */

const WHY_ICONS = [Globe2, Users, Briefcase];

export default function Destinations() {
  const { content } = useCms();
  const { open: openConsultation } = useConsultation();
  const page = content.destinationsPage;
  const why = useInView<HTMLUListElement>(0.2);

  return (
    <div className="lp">
      <ScrollProgress />

      <DestinationsHero
        title={page.heroTitle}
        highlight={page.heroHighlight}
        subtitle={page.heroSubtitle}
        onBook={() => openConsultation("Destinations")}
      />

      <DestinationFinder />

      <CountryCompare />

      {/* ---- why study abroad at all (CMS) ---- */}
      <section className="lp-section" aria-labelledby="why-abroad">
        <div className="lp-frame">
          <Reveal as="p" className="lp-meta" y={10}>
            Choosing a country
          </Reveal>
          <Reveal as="h2" id="why-abroad" className="lp-head mt-3" y={14} delay={50}>
            {page.whyTitle} {page.whyHighlight}
          </Reveal>
          <ul ref={why.ref} {...why.stateProps} className="ds-why mt-10">
            {page.whyCards.map((card, i) => {
              const Icon = WHY_ICONS[i % WHY_ICONS.length];
              return (
                <li key={card.id} style={{ "--i": i } as React.CSSProperties}>
                  <span className="ds-why-icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <h3 className="ds-why-title">{card.title}</h3>
                  <p className="lp-body lp-soft mt-2">{card.description}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---- close ---- */}
      <section className="lp-field-gold" aria-labelledby="dest-cta">
        <div className="lp-frame flex flex-wrap items-center justify-between gap-6 py-14">
          <div>
            <Reveal as="h2" id="dest-cta" className="lp-head" y={14}>
              {page.ctaTitle}
            </Reveal>
            <Reveal as="p" className="lp-body mt-3 max-w-[52ch]" delay={70}>
              {page.ctaSubtitle}
            </Reveal>
          </div>
          <Reveal delay={130}>
            <button
              type="button"
              className="lp-btn"
              onClick={() => openConsultation("Destinations")}
            >
              {page.ctaButton}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
