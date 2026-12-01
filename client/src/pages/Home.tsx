import { ArrowDown, ArrowRight } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { CountUp, ScrollProgress } from "@/components/Reveal";
import HeroGlobe from "@/components/HeroGlobe";
import WordRise from "@/components/WordRise";
import { useConsultation } from "@/components/ConsultationDialog";
import { COUNTRIES } from "@/lib/countries";
import WhatWeDo from "@/components/home/WhatWeDo";
import DestinationIndex from "@/components/home/DestinationIndex";
import SpeakeasyBand from "@/components/home/SpeakeasyBand";
import JourneySteps from "@/components/home/JourneySteps";
import { WhatWeHoldTo, WhyUs } from "@/components/home/WhyUs";
import StudentVoices from "@/components/home/StudentVoices";
import HomeClose from "@/components/home/HomeClose";
import { GatedSections, VisaSuccess } from "@/components/home/GatedSections";
import "@/styles/home.css";

/* ====================================================================== *
 *  THE LANDING PAGE                                                      *
 *                                                                        *
 *  Renovated 2026-11-27 in the language of About, Contact and Services.  *
 *  The page sells the whole business in one scroll, in the order a       *
 *  student asks the questions:                                           *
 *                                                                        *
 *    hero          the globe, and what we do in one line                 *
 *    figures       the office's published figures, as a slim floor       *
 *    what we do    three stages as a bento of photo tiles                *
 *    destinations  an index of the countries with a live preview         *
 *    Speakeasy     the in-house IELTS centre, on a navy field            *
 *    how it works  four steps down a line that fills as you scroll       *
 *    why us        a numbered list beside the arch                       *
 *    mission       one statement that lights up as you read it           *
 *    students      a quote carousel and where students landed            *
 *    next step     a gold band, then every way to reach the office       *
 *                                                                        *
 *  Every section looks different from its neighbours, every entrance is  *
 *  keyed on data-armed inside no-preference (see about/useInView.ts),    *
 *  and nothing here states a number the client has not already          *
 *  published. The country count is read off lib/countries.ts.            *
 *                                                                        *
 *  THE HERO'S STRUCTURE IS LOAD-BEARING. Read its comments before        *
 *  touching it: only the copy block inside it was restyled. The copy's   *
 *  entrance waits for the opening curtain to lift (see home.css).        *
 * ====================================================================== */

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function Home() {
  const { content } = useCms();
  const { open: openConsultation } = useConsultation();
  const {
    home,
    about,
    services,
    successStories,
    successPage,
    contact,
    global: g,
  } = content;

  const figures = [
    home.hero.stats[0] ?? { value: "500+", label: "Students placed" },
    home.hero.stats[1] ?? { value: "50+", label: "Universities" },
    { value: String(COUNTRIES.length), label: "Countries we file for" },
  ];

  return (
    <div className="lp">
      <ScrollProgress />

      {/* ============ HERO ============ */}
      {/* The hero is a full navy field, the way the reference site does it:
          the globe glows on it instead of washing out, and the header and
          utility bar above continue the same block. Everything below the
          figures strip returns to white. */}
      {/* MOBILE AND DESKTOP ARE TWO LAYOUTS, NOT ONE SCALED DOWN.
          Desktop: copy left, globe absolutely placed on the right half.
          Mobile: a plain column: copy, then the globe in a band of its own.

          It used to be the desktop layout at every width: the globe pinned
          at `top-[50svh]` with the copy holding a `pb-[44svh]` spacer under
          it. Both numbers assume the copy fits in half the screen, and on a
          phone it does not: the headline, a five-line paragraph, two
          buttons and a disclaimer run past 50svh, the section grows to fit
          them, and because the globe is positioned against that taller
          section it slides below the fold and gets cut in half. The fix is
          not a better magic number; it is to stop positioning the globe
          against a box whose height the copy controls. */}
      <section
        className="lp-field-ink hm-hero relative flex flex-col justify-center overflow-hidden lg:min-h-[min(42rem,calc(100svh-8rem))]"
        aria-labelledby="hero-title"
      >
        {/* MOBILE: the globe leads, the copy answers it: the reference
            site's arrangement, measured at 390px: its canvas is full-bleed
            behind everything and the headline block starts at 54% of the
            viewport, so you meet the picture first and read underneath it.

            It is `order-1` rather than simply first in the DOM because the
            desktop layout needs the copy first for reading order, and the
            globe is decorative there. The gradient at the foot of the band
            is what stops it looking like two stacked boxes: the navy of the
            scene and the navy of the section are the same colour, so the
            seam only disappears if the canvas fades into it. */}
        <div className="lp-hero-stage pointer-events-auto order-1 relative h-[46svh] min-h-[17rem] w-full lg:order-none lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:min-h-0 lg:w-[58%]">
          <HeroGlobe />
          <div className="lp-hero-fade pointer-events-none absolute inset-x-0 bottom-0 h-24 lg:hidden" />
        </div>

        {/* The wrapper spans the full width so the copy keeps the page's
            margins, which means it lies over the canvas on the right. Left
            clickable it swallowed every mouse press meant for the globe, so
            the globe could not be dragged at all. The frame lets pointers
            through; only the copy block itself takes them back. */}
        <div className="lp-frame pointer-events-none relative z-10 order-2 w-full lg:order-none">
          {/* The copy rides up into the foot of the globe band so the two
              read as one field rather than a picture with a caption. No
              bottom spacer: the globe is a sibling in this column now, not
              an absolutely-placed layer that needs room reserved for it. */}
          <div className="pointer-events-auto -mt-6 max-w-[36rem] pb-8 lg:mt-0 lg:max-w-[48%] lg:pb-0 lg:pt-0">
            <p className="ab-eyebrow lp-meta hm-hero-eyebrow" style={fade(80)}>
              <span className="ab-pip" aria-hidden="true" />
              {home.hero.badge}
            </p>
            <h1 id="hero-title" className="lp-display mt-4">
              <WordRise text={home.hero.title} start={180} />
              <WordRise
                text={home.hero.titleHighlight}
                start={180 + home.hero.title.split(/\s+/).length * 55}
                gold
              />
            </h1>
            <p className="lp-lead lp-soft ab-fade mt-5" style={fade(560)}>
              {home.hero.description}
            </p>
            <div className="lp-btn-row ab-fade mt-7" style={fade(660)}>
              <button
                type="button"
                onClick={() => openConsultation("Home")}
                className="lp-btn"
                data-hero-cta
              >
                {home.hero.ctaButton}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a href="#countries" className="lp-btn lp-btn-quiet">
                {home.hero.learnMoreButton}
                <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
            <p
              className="lp-small lp-soft ab-fade mt-6 max-w-[46ch]"
              style={fade(760)}
            >
              {home.hero.disclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* ============ FIGURES: the floor of the hero ============ */}
      {/* Kept at the size they always were (about a section heading) and
          set the way the About and Services heroes set theirs. The
          country count is the length of the destination list. */}
      <section className="lp-field-ink hm-figs" aria-labelledby="figures-title">
        <h2 id="figures-title" className="sr-only">
          Study Hub BD in numbers
        </h2>
        <dl className="ab-strip">
          <div className="lp-frame ab-strip-row">
            {figures.map((f) => (
              <div key={f.label} className="ab-stat">
                <dt>{f.label}</dt>
                <dd>
                  <CountUp value={f.value} />
                </dd>
              </div>
            ))}
          </div>
        </dl>
      </section>

      <WhatWeDo
        eyebrow={`${home.servicesSection.title} ${home.servicesSection.titleHighlight}`}
        title={home.servicesSection.heading}
        lead={home.servicesSection.subtitle}
        services={services}
      />

      <DestinationIndex
        title={`${home.destinationsSection.title} ${home.destinationsSection.titleHighlight}`}
        lead={home.destinationsSection.subtitle}
      />

      <SpeakeasyBand
        content={about.speakeasy}
        title={home.speakeasyBand.title}
        lead={home.speakeasyBand.lead}
        onAsk={() => openConsultation("Speakeasy")}
      />

      <VisaSuccess />

      <JourneySteps
        content={home.journey}
        onBook={() => openConsultation("Home")}
      />

      <WhyUs
        title={`${about.whyChooseTitle} ${about.whyChooseHighlight}`}
        items={about.whyChooseUs}
      />

      <WhatWeHoldTo mission={about.mission} values={about.values} />

      <StudentVoices
        title={`${successPage.testimonialTitle} ${successPage.testimonialHighlight}`}
        quotes={successPage.testimonials}
        stories={successStories}
      />

      <GatedSections />

      <HomeClose
        title={home.ctaSection.title}
        subtitle={home.ctaSection.subtitle}
        button={home.ctaSection.buttonText}
        visitTitle={home.visit.title}
        visitLead={home.visit.lead}
        onBook={() => openConsultation("Home")}
        phone1={g.phone1}
        phone2={g.phone2}
        whatsapp={g.whatsapp}
        email={g.email}
        address={g.address}
        hours={contact.hours}
        directionsUrl={contact.mapDirectionsUrl}
      />
    </div>
  );
}
