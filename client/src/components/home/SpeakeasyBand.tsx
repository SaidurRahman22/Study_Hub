import { Link } from "wouter";
import { ArrowRight, BookOpen, Headphones, Mic, PenLine } from "lucide-react";
import Picture from "@/components/Picture";
import SpeakeasyLogo from "@/components/SpeakeasyLogo";
import { CountUp } from "@/components/Reveal";
import { useInView } from "@/components/about/useInView";
import type { SpeakeasyContent } from "@/components/about/types";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: Speakeasy                                                       *
 *                                                                        *
 *  The in-house IELTS and English centre is the one thing a student      *
 *  cannot get from a consultancy that only files paperwork, so it gets   *
 *  a navy field of its own on the home page: the mark with its bars      *
 *  rising, the course as published figures, and the four papers of the   *
 *  test as four tiles. Every figure and skill line is read from the CMS  *
 *  block the About and Services pages also use.                          *
 * ====================================================================== */

const SKILL_ICON: Record<string, typeof Headphones> = {
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Speaking: Mic,
};

export default function SpeakeasyBand({
  content,
  title,
  lead,
  onAsk,
}: {
  content: SpeakeasyContent;
  title: string;
  lead: string;
  onAsk: () => void;
}) {
  const view = useInView<HTMLDivElement>(0.2);
  const t = content.trainer;

  return (
    <section
      className="lp-field-ink lp-section hm-se"
      aria-labelledby="se-title"
    >
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />
      <div
        ref={view.ref}
        {...view.stateProps}
        className="lp-frame lp-grid relative items-center"
      >
        <div className="col-span-12 lg:col-span-6 ab-stagger">
          <SpeakeasyLogo tone="light" size="lg" animate />
          <h2 id="se-title" className="lp-head mt-8">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{lead}</p>
          <dl className="hm-se-facts mt-8">
            {content.facts.slice(0, 4).map((f, i) => (
              <div key={`${i}-${f.label}`}>
                <dt>{f.label}</dt>
                <dd>
                  <CountUp value={f.value} />
                </dd>
              </div>
            ))}
          </dl>
          <div className="lp-btn-row mt-8">
            <Link href="/ielts" className="lp-btn">
              See the IELTS course
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <button type="button" className="lp-btn lp-btn-quiet" onClick={onAsk}>
              Ask about the next batch
            </button>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 mt-10 lg:mt-0">
          <ul className="hm-se-skills" aria-label="The four IELTS papers we train for">
            {content.skills.map((s, i) => {
              const Icon = SKILL_ICON[s.name] ?? BookOpen;
              return (
                <li
                  key={s.name}
                  className="hm-se-skill"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span className="hm-se-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3 className="hm-se-name">{s.name}</h3>
                  <p className="hm-se-sum">{s.summary}</p>
                </li>
              );
            })}
          </ul>
          <p className="hm-se-trainer">
            <span className="hm-se-face">
              <Picture
                src={asset(t.thumb || t.photo)}
                alt=""
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span>
              Classes are led by <strong>{t.name}</strong>, {t.role}.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
