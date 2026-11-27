import { ArrowRight, MessageCircle } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import RichText from "@/components/RichText";
import { useConsultation } from "@/components/ConsultationDialog";
import { Reveal, ScrollProgress } from "@/components/Reveal";
import { whatsappHref } from "@/lib/phone";
import IeltsHero from "@/components/ielts/IeltsHero";
import CourseMonth from "@/components/ielts/CourseMonth";
import PaperExplorer from "@/components/ielts/PaperExplorer";
import { TestVersions, BandOpens } from "@/components/ielts/TestVersions";
import SpeakeasyTrainer from "@/components/ielts/SpeakeasyTrainer";
import JapaneseCourse, { type JapaneseContent } from "@/components/ielts/JapaneseCourse";
import IeltsFaq from "@/components/ielts/IeltsFaq";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS                                                                 *
 *                                                                        *
 *  Rebuilt 2026-11-27 in the language of About, Contact and Services:    *
 *  the navy hero field, the word-rise headline, the arch, the scroll     *
 *  choreography. In the order a candidate needs it:                      *
 *    1. the hero, with the band calculator as its picture (and a target  *
 *       picker, so the gap is measured against YOUR offer);              *
 *    2. the one-month course, drawn as the month it is;                  *
 *    3. the four papers, one at a time, and how each is practised;       *
 *    4. Academic or General Training, the expensive decision;            *
 *    5. Speakeasy and its trainer, from the same CMS block as About;     *
 *    6. where the band is read, linking into the country guides;         *
 *    7. Japanese language preparation, when the CMS has it;              *
 *    8. questions, and a closing band to enrol.                          *
 *                                                                        *
 *  The agency's copy comes from the CMS; facts about the test itself are *
 *  hard-coded on purpose, because the format belongs to the test's       *
 *  owner and should not drift because someone edited a page.            *
 * ====================================================================== */

const num = (v: string | undefined, fallback: number) => {
  const n = Number(String(v ?? "").match(/\d+/)?.[0]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export default function IELTS() {
  const { content } = useCms();
  const { open: openConsultation } = useConsultation();
  const ielts = content.ielts;
  const cta = ielts.hero.ctaButton || "Book a consultation";

  const classes = num(ielts.courseStats.classes, 12);
  const perWeek = num(ielts.courseStats.perWeek, 3);
  const mockTests = Number(ielts.courseStats.mockTests) || 0;

  /* the hero's floor: the course in four figures, all read off the CMS */
  const stats = [
    {
      value: ielts.courseStats.months || "1",
      label: (ielts.courseStats.months || "1").trim() === "1" ? "Month, start to finish" : "Months, start to finish",
    },
    { value: String(classes), label: "Classes in the course" },
    { value: String(perWeek), label: "Classes every week" },
    ...(mockTests > 0
      ? [{ value: String(mockTests), label: mockTests === 1 ? "Full mock test" : "Full mock tests" }]
      : []),
  ];

  const enrol = () => openConsultation("IELTS");

  return (
    <div className="lp">
      <ScrollProgress />

      <IeltsHero
        title={ielts.hero.title}
        highlight={ielts.hero.titleHighlight}
        suffix={ielts.hero.titleSuffix}
        description={ielts.hero.description}
        cta={cta}
        stats={stats}
        onEnrol={enrol}
      />

      <CourseMonth
        title={ielts.programTitle}
        description={ielts.programDescription}
        classes={classes}
        perWeek={perWeek}
        mockTests={mockTests}
        features={ielts.courseFeatures ?? []}
      />

      <PaperExplorer
        title={ielts.papers.title}
        lead={ielts.papers.lead}
        skills={content.about.speakeasy.skills}
        curriculum={ielts.curriculum ?? []}
      />

      <TestVersions />

      <SpeakeasyTrainer content={content.about.speakeasy} why={ielts.whyChooseUs ?? []} />

      <BandOpens />

      <JapaneseCourse
        content={(content as { japanese?: JapaneseContent }).japanese}
        onAsk={() => openConsultation("Japanese language")}
      />

      <IeltsFaq content={ielts.faq} />

      {/* ============ CLOSE ============ */}
      <section className="lp-field-gold" aria-labelledby="ielts-cta">
        <div className="lp-frame flex flex-wrap items-center justify-between gap-6 py-14">
          <div>
            <Reveal as="h2" id="ielts-cta" className="lp-head" y={14}>
              {ielts.ctaTitle}
            </Reveal>
            <Reveal delay={70}>
              <RichText as="p" className="lp-body mt-3 max-w-[52ch]" text={ielts.ctaSubtitle} />
            </Reveal>
          </div>
          <Reveal delay={130}>
            <div className="lp-btn-row">
              <button type="button" className="lp-btn lp-btn-ink" onClick={enrol}>
                {ielts.ctaButton || cta}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <a
                href={whatsappHref(
                  content.global.whatsapp,
                  "Hello! I would like to join the next IELTS batch at Speakeasy.",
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
