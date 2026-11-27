import { ArrowRight, MessageCircle } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { useConsultation } from "@/components/ConsultationDialog";
import { Reveal, ScrollProgress } from "@/components/Reveal";
import { whatsappHref } from "@/lib/phone";
import ServicesHero from "@/components/services/ServicesHero";
import ServiceExplorer from "@/components/services/ServiceExplorer";
import HowItWorks from "@/components/services/HowItWorks";
import ServiceGrid from "@/components/services/ServiceGrid";
import SpeakeasyFeature from "@/components/services/SpeakeasyFeature";
import "@/styles/services.css";

/* ====================================================================== *
 *  SERVICES                                                              *
 *                                                                        *
 *  Renovated 2026-11-27 in the language of About and Contact: the navy   *
 *  hero field, the word-rise headline, the arch, the scroll choreography.*
 *                                                                        *
 *  THE IDEA: every step is handled in one place, so the page is built    *
 *  in the order a student meets the work:                                *
 *    1. the hero deals three photographs, Learn, Apply, Fly;             *
 *    2. the explorer: pick the area you need and see what is in it;      *
 *    3. how it works: three stages lit by your own scrolling;            *
 *    4. every service, filterable by stage, each one a way to ask;       *
 *    5. Speakeasy, the one service nobody else nearby offers;            *
 *    6. a closing band.                                                  *
 *                                                                        *
 *  All of the services, areas and items still come from the CMS. Stages, *
 *  icons and the Speakeasy mark come from lib/services.ts, shared with   *
 *  the About page.                                                       *
 * ====================================================================== */

export default function Services() {
  const { content } = useCms();
  const { open: openConsultation } = useConsultation();
  const page = content.servicesPage;
  const services = content.services;

  return (
    <div className="lp">
      <ScrollProgress />

      <ServicesHero
        title={page.heroTitle}
        highlight={page.heroHighlight}
        subtitle={page.heroSubtitle}
        serviceCount={services.length}
        areaCount={page.categories.length}
        onBook={() => openConsultation("Services")}
      />

      <ServiceExplorer
        title={page.explorer.title}
        lead={page.explorer.lead}
        categories={page.categories}
        onAsk={(topic) => openConsultation(topic)}
      />

      <HowItWorks title={page.howItWorks.title} lead={page.howItWorks.lead} />

      <ServiceGrid
        title={page.grid.title}
        lead={page.grid.lead}
        services={services}
        onAsk={(topic) => openConsultation(topic)}
      />

      <SpeakeasyFeature
        content={content.about.speakeasy}
        title={page.speakeasy.title}
        lead={page.speakeasy.lead}
      />

      {/* ============ CLOSE ============ */}
      <section className="lp-field-gold" aria-labelledby="svc-cta">
        <div className="lp-frame flex flex-wrap items-center justify-between gap-6 py-14">
          <div>
            <Reveal as="h2" id="svc-cta" className="lp-head" y={14}>
              {page.ctaTitle}
            </Reveal>
            <Reveal as="p" className="lp-body mt-3 max-w-[52ch]" delay={70}>
              {page.ctaSubtitle}
            </Reveal>
          </div>
          <Reveal delay={130}>
            <div className="sv2-cta-actions">
              <button
                type="button"
                className="lp-btn lp-btn-ink"
                onClick={() => openConsultation("Services")}
              >
                {page.ctaButton}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a
                href={whatsappHref(
                  content.global.whatsapp,
                  "Hello! I would like to know which of your services I need.",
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
    </div>
  );
}
