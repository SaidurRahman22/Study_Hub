import { Link } from "wouter";
import Picture from "@/components/Picture";
import AboutHero from "@/components/AboutHero";
import SpeakeasySection from "@/components/about/SpeakeasySection";
import TeamSection from "@/components/about/TeamSection";
import PartnersSection from "@/components/about/PartnersSection";
import ServicesJourney from "@/components/about/ServicesJourney";
import OfficeMapSection from "@/components/about/OfficeMapSection";
import { ArrowRight } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { useConsultation } from "@/components/ConsultationDialog";
import { Reveal, ScrollProgress } from "@/components/Reveal";
import { useCountries } from "@/lib/countries";
import { asset } from "@/lib/asset";

/* ====================================================================== *
 *  ABOUT                                                                 *
 *                                                                        *
 *  The idea the page is built on: one team takes a student the whole     *
 *  way to a seat abroad, rather than handing the file on at every        *
 *  stage. The opening says that and shows where students end up; the     *
 *  district comes afterwards, as the reason you can walk in and ask      *
 *  about your own file, not as the limit of who this is for. The office  *
 *  is in Tangail today and the headline does not depend on that.         *
 *                                                                        *
 *  Nothing here claims a number the client has not already published.    *
 *  The figures come from the CMS, the service list is the real one, and  *
 *  the destination count is read off the data rather than typed in.      *
 * ====================================================================== */

export default function About() {
  const { content } = useCms();
  const COUNTRIES = useCountries();
  const { open: openConsultation } = useConsultation();
  const { about, services, contact, global: g } = content;

  /* Why a student picks this office over the next one: the same list the
   * Home page shows (about.whyChooseUs). Each item may carry a longer
   * `aboutDescription` for this page; without one, the shared description
   * is used, so the two pages can never drift apart unnoticed. */
  const reasons = about.whyChooseUs.map((r) => ({
    id: r.id,
    title: r.title,
    body: r.aboutDescription || r.description,
  }));

  return (
    <div className="lp">
      <ScrollProgress />

      {/* ============ HERO ============ */}
      {/* Its own component, because it is the one part of this page that is
          not a block of prose: see AboutHero.tsx for why the subject of the
          opening is the work and the destinations rather than the district,
          and how the rails are kept to ~210 KB rather than 1.2 MB. */}
      <AboutHero
        eyebrow={`About ${g.siteName}`}
        title={about.hero.title}
        highlight={about.hero.titleHighlight}
        subtitle={about.hero.subtitle}
        serviceCount={services.length}
        onBook={() => openConsultation("About")}
      />

      {/* ============ SPEAKEASY ============ */}
      {/* Replaces the old "One office, from the first question to the visa"
          story and its At-a-glance panel: the in-house language centre now
          has a name, and it is the strongest thing this office can say
          about itself, so it comes straight after the hero. */}
      <SpeakeasySection
        content={about.speakeasy}
        onBook={() => openConsultation("Speakeasy")}
      />

      {/* ============ MEET OUR TEAM ============ */}
      <TeamSection content={about.team} />

      {/* ============ OUR PARTNERS ============ */}
      <PartnersSection content={about.partners} />

      {/* ============ OUR SERVICES ============ */}
      {/* The twelve services as a three-stage journey (Prepare, Apply, Go)
          rather than a two-column bullet list. See ServicesJourney.tsx. The
          Mission and vision block that stood above this was removed at the
          client's request on 2026-11-27; its text is still in the CMS. */}
      <ServicesJourney services={services} content={about.servicesJourney} />

      {/* ============ VALUES ============ */}
      <section
        className="lp-section lp-field-step"
        aria-labelledby="values-title"
      >
        <div className="lp-frame">
          <Reveal
            as="h2"
            id="values-title"
            className="lp-head mt-3"
            y={14}
            delay={50}
          >
            {about.valuesTitle}
          </Reveal>

          <ul className="lp-swap mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v, i) => (
              <Reveal as="li" key={v.id} delay={i * 70} y={14}>
                <div
                  className={`lp-panel lp-panel-plain lp-swap-item h-full ${i === 0 ? "lp-swap-lead" : ""}`}
                >
                  <span className="lp-rule" aria-hidden="true" />
                  <h3
                    className="mt-4 font-semibold"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "var(--text-body)",
                    }}
                  >
                    {v.title}
                  </h3>
                  <p className="lp-body lp-soft mt-2">{v.description}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ WHY CHOOSE US ============ */}
      <section className="lp-section" aria-labelledby="why-title">
        <div className="lp-frame lp-grid items-start">
          <div className="col-span-12 lg:col-span-5">
            <Reveal
              as="h2"
              id="why-title"
              className="lp-head mt-3"
              y={14}
              delay={50}
            >
              {about.whyChooseTitle} {about.whyChooseHighlight}
            </Reveal>
            <Reveal className="mt-8" y={18} delay={120}>
              <figure className="m-0">
                <span className="lp-media block aspect-[4/3] w-full">
                  <img
                    src={asset("/images/slots/passport-stamps.jpg")}
                    alt="An open passport showing border entry stamps"
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="lp-drift"
                  />
                </span>
                <figcaption className="lp-small lp-soft mt-3">
                  A passport full of entry stamps.
                </figcaption>
              </figure>
            </Reveal>
          </div>

          <ul className="lp-swap col-span-12 grid gap-3 lg:col-span-7">
            {reasons.map((r, i) => (
              <Reveal as="li" key={r.id ?? `${i}-${r.title}`} delay={60 + i * 70} y={14}>
                <div
                  className={`lp-panel lp-swap-item h-full ${i === 0 ? "lp-swap-lead" : ""}`}
                >
                  <h3
                    className="font-semibold"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "var(--text-body)",
                    }}
                  >
                    {r.title}
                  </h3>
                  <p className="lp-body lp-soft mt-2">{r.body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ WHERE STUDENTS GO ============ */}
      <section
        className="lp-section lp-field-step"
        aria-labelledby="where-title"
      >
        <div className="lp-frame">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Reveal
                as="h2"
                id="where-title"
                className="lp-head mt-3"
                y={14}
                delay={50}
              >
                {about.whereStudentsGo.title}
              </Reveal>
            </div>
            <Reveal delay={110}>
              <Link
                href="/destinations"
                className="lp-link lp-body font-medium"
              >
                All {COUNTRIES.length} destinations →
              </Link>
            </Reveal>
          </div>

          {/* Sixteen countries: 2, 4 or 8 across, so every row is full
              (5 across, sized for ten, left one card alone on a row). */}
          <ul className="lp-swap mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {COUNTRIES.map((c, i) => (
              <Reveal as="li" key={c.slug} delay={Math.min(i, 9) * 35} y={12}>
                <Link
                  href={`/destinations/${c.slug}`}
                  className={`lp-card lp-swap-item block h-full ${i === 0 ? "lp-swap-lead" : ""}`}
                >
                  <span className="lp-card-media">
                    <Picture
                      src={asset(`/images/world/${c.slug}.jpg`)}
                      alt=""
                      width={480}
                      height={360}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="lp-card-body">
                    <span className="lp-card-title">{c.name}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ FIND US ============ */}
      {/* An animated route map from the office to every destination,
          in place of four photographs of the district. See
          OfficeMapSection.tsx. */}
      <OfficeMapSection
        title={about.officeMap.title}
        lead={about.officeMap.lead}
        address={g.address}
        hours={contact.hours}
        phone={g.phone1}
        directionsUrl={contact.mapDirectionsUrl}
      />

      {/* ============ CLOSE ============ */}
      <section className="lp-field-gold" aria-labelledby="about-cta">
        <div className="lp-frame flex flex-wrap items-center justify-between gap-6 py-14">
          <div>
            <Reveal as="h2" id="about-cta" className="lp-head" y={14}>
              {about.ctaTitle}
            </Reveal>
            <Reveal as="p" className="lp-body mt-3 max-w-[52ch]" delay={70}>
              {about.ctaSubtitle}
            </Reveal>
          </div>
          <Reveal delay={130}>
            <button
              type="button"
              className="lp-btn lp-btn-ink"
              onClick={() => openConsultation("About")}
            >
              {about.ctaButton}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
