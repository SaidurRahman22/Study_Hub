import { MessageCircle, ArrowRight } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import RichText from "@/components/RichText";
import { useConsultation } from "@/components/ConsultationDialog";
import { Reveal, ScrollProgress } from "@/components/Reveal";
import { whatsappHref } from "@/lib/phone";
import ContactHero from "@/components/contact/ContactHero";
import ContactForm from "@/components/contact/ContactForm";
import ContactVisit from "@/components/contact/ContactVisit";
import ContactPrepare from "@/components/contact/ContactPrepare";
import { useOfficeStatus } from "@/components/contact/useOfficeStatus";
import { cleanSchedule } from "@/lib/officeHours";

/* ====================================================================== *
 *  CONTACT                                                               *
 *                                                                        *
 *  Renovated 2026-11-27 in the About page's language: same hero field,   *
 *  same word-rise headline, same arch, same scroll choreography.         *
 *                                                                        *
 *  THE IDEA: four ways to reach one team, and the answer to the question *
 *  that picks between them, "is anyone there right now?". The page is in *
 *  the order a visitor decides:                                          *
 *    1. the four channels, with the office's live open/closed status     *
 *       (in Bangladesh time, for students and parents abroad);           *
 *    2. the form, for people who would rather write, with what happens   *
 *       after Send beside it;                                            *
 *    3. the walk-in: the working map and the week drawn as seven days;   *
 *    4. what to bring, so the first meeting ends with real options;      *
 *    5. a closing band with the two quickest routes.                     *
 *                                                                        *
 *  The form posts to the Laravel API exactly as before, and every field  *
 *  the admin's Contact editor exposes is still rendered somewhere here.  *
 * ====================================================================== */

export default function Contact() {
  const { content } = useCms();
  const { open: openConsultation } = useConsultation();
  const c = content.contact;
  const g = content.global;
  /* One schedule drives the live badge, the week strip and the hours note
     (and, in lib/structuredData.ts, Google's opening hours). */
  const schedule = cleanSchedule(c.schedule);
  const status = useOfficeStatus(schedule);

  return (
    <div className="lp">
      <ScrollProgress />

      <ContactHero
        title={c.hero.title}
        highlight={c.hero.titleHighlight}
        subtitle={c.hero.subtitle}
        phone={g.phone1}
        whatsapp={g.whatsapp}
        email={g.email}
        address={g.address}
        hours={c.hours}
        schedule={schedule}
        responseTime={c.responseTime}
        status={status}
      />

      <ContactForm
        phone={g.phone1}
        whatsapp={g.whatsapp}
        copy={c.form}
        responseTime={c.responseTime}
        onBook={() => openConsultation("Contact")}
      />

      <ContactVisit
        title={c.visit.title}
        lead={c.visit.lead}
        address={g.address}
        hours={c.hours}
        schedule={schedule}
        phone2={g.phone2}
        mapEmbedUrl={c.mapEmbedUrl}
        directionsUrl={c.mapDirectionsUrl}
        status={status}
      />

      <ContactPrepare
        title={c.prepare.title}
        lead={c.prepare.lead}
        items={c.prepare.items}
        onBook={() => openConsultation("Contact")}
      />

      {/* ============ CLOSE ============ */}
      <section
        className="lp-section lp-field-ink ct2-cta"
        aria-labelledby="contact-cta"
      >
        <span className="ab-aurora" aria-hidden="true" />
        <div className="lp-frame relative">
          <div className="lp-grid items-center">
            <div className="col-span-12 lg:col-span-7">
              <Reveal as="h2" id="contact-cta" className="lp-head" y={14}>
                {c.ctaTitle}
              </Reveal>
              <RichText
                as="p"
                className="lp-lead mt-4 opacity-85"
                text={c.ctaSubtitle}
              />
            </div>
            <Reveal
              className="col-span-12 lg:col-span-5 mt-8 lg:mt-0"
              y={14}
              delay={100}
            >
              <div className="ct2-cta-actions">
                <a
                  href={whatsappHref(
                    g.whatsapp,
                    "Hello! I would like to talk to a counsellor about studying abroad.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-btn"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  Message on WhatsApp
                </a>
                <button
                  type="button"
                  className="lp-btn lp-btn-quiet"
                  onClick={() => openConsultation("Contact")}
                >
                  {c.ctaButton}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
