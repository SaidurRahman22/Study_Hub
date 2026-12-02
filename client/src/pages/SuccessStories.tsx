import { Link } from "wouter";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { useConsultation } from "@/components/ConsultationDialog";
import { ScrollProgress } from "@/components/Reveal";
import { useInView } from "@/components/about/useInView";
import StoriesHero, { type Placement } from "@/components/stories/StoriesHero";
import StoryExplorer from "@/components/stories/StoryExplorer";
import QuoteWall from "@/components/stories/QuoteWall";
import VisaWall from "@/components/stories/VisaWall";
import WhereTheyWent from "@/components/stories/WhereTheyWent";
import { COUNTRIES } from "@/lib/countries";
import { whatsappHref } from "@/lib/phone";
import "@/styles/about-sections.css";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES                                                       *
 *                                                                        *
 *  Renovated 2026-11-27 in the language of About, Contact and Services.  *
 *                                                                        *
 *    1. the hero: a departures board of where these students went;      *
 *    1b. visa day: the office's own photos, filterable by country;      *
 *    2. one story at a time, every student listed beside it as tabs;     *
 *    3. the unnamed testimonials, as a wall of quotes;                   *
 *    4. the same students by country, each linked to its guide;          *
 *    5. a closing band.                                                  *
 *                                                                        *
 *  Built around one rule: this page shows nobody's face unless Study     *
 *  Hub owns the photograph and has the student's permission (see         *
 *  components/stories/storyData.ts). It invents no story, number or      *
 *  outcome: every count on it is counted off the CMS.                    *
 * ====================================================================== */

/** The stories grouped by country, in the order they first appear. */
function placementsOf(
  stories: { country: string; university: string }[],
): Placement[] {
  const map = new Map<string, Placement>();
  for (const s of stories) {
    if (!s.country) continue;
    const p = map.get(s.country) ?? {
      country: s.country,
      universities: [],
      students: 0,
    };
    p.students += 1;
    if (s.university && !p.universities.includes(s.university)) {
      p.universities.push(s.university);
    }
    map.set(s.country, p);
  }
  return Array.from(map.values());
}

export default function SuccessStories() {
  const { content } = useCms();
  const { open: openConsultation } = useConsultation();
  const stories = content.successStories;
  const page = content.successPage;
  const home = content.home;
  const placements = placementsOf(stories);
  const close = useInView<HTMLDivElement>(0.3);

  const figures = [
    home.hero.stats[0] ?? { value: "500+", label: "Students placed" },
    { value: String(COUNTRIES.length), label: "Countries we file for" },
    home.hero.stats[1] ?? { value: "50+", label: "Universities" },
  ];

  return (
    <div className="lp">
      <ScrollProgress />

      <StoriesHero
        title={page.heroTitle}
        highlight={page.heroHighlight}
        subtitle={page.heroSubtitle}
        placements={placements}
        figures={figures}
        onBook={() => openConsultation("SuccessStories")}
      />

      <VisaWall
        title={page.visaWall.title}
        lead={page.visaWall.lead}
        items={page.visaWall.items}
      />

      <StoryExplorer
        title={page.explorer.title}
        lead={page.explorer.lead}
        stories={stories}
      />

      <QuoteWall
        title={page.wall.title}
        lead={page.wall.lead}
        items={page.testimonials}
      />

      <WhereTheyWent
        title={page.went.title}
        lead={page.went.lead}
        placements={placements}
      />

      {/* ============ CLOSE ============ */}
      <section className="lp-field-gold st-close" aria-labelledby="ss-cta">
        <div
          ref={close.ref}
          {...close.stateProps}
          className="lp-frame st-close-inner ab-stagger"
        >
          <div>
            <h2 id="ss-cta" className="lp-head">
              {page.ctaTitle}
            </h2>
            <p className="lp-body mt-3 max-w-[54ch]">{page.ctaSubtitle}</p>
            <p className="lp-small mt-4">
              Not sure where to start? See{" "}
              <Link href="/services" className="lp-link">
                what we handle
              </Link>{" "}
              or{" "}
              <Link href="/ielts" className="lp-link">
                IELTS at Speakeasy
              </Link>
              .
            </p>
          </div>
          <div className="lp-btn-row">
            <button
              type="button"
              className="lp-btn lp-btn-ink"
              onClick={() => openConsultation("SuccessStories")}
            >
              {page.ctaButton}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a
              href={whatsappHref(
                content.global.whatsapp,
                "Hello! I would like to talk about studying abroad.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-btn lp-btn-quiet"
            >
              <MessageCircle size={17} aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
