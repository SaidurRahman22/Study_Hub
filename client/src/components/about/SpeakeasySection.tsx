import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import Picture from "@/components/Picture";
import SpeakeasyLogo, { SpeakeasyMark } from "@/components/SpeakeasyLogo";
import { CountUp } from "@/components/Reveal";
import { asset } from "@/lib/asset";
import { useInView } from "./useInView";
import { usePointerTilt } from "./usePointerTilt";
import type { SpeakeasyContent } from "./types";
import "@/styles/about-sections.css";

/* ====================================================================== *
 *  SPEAKEASY, introduced on the About page                               *
 *                                                                        *
 *  This block replaced the "One office, from the first question to the   *
 *  visa" story and its At-a-glance panel. The claim it makes is the one  *
 *  the old block buried in its third paragraph: the language training is *
 *  taught in the same building as the applications are prepared, so one  *
 *  team answers for the score AND the file it supports. Now that the     *
 *  training has a name, it leads.                                        *
 *                                                                        *
 *  THE LIVE THING is the four-skills switcher: the visitor picks the     *
 *  part of the test they are worried about and reads how it is taught.   *
 *  It is a real WAI-ARIA tab set (arrow keys, Home and End, roving       *
 *  tabindex), because a row of buttons that only looks like tabs is a    *
 *  trap for anyone on a keyboard or a screen reader.                     *
 *                                                                        *
 *  Every figure here is one the IELTS page already publishes (12         *
 *  classes, 3 a week, 1 mock test). Nothing about pass rates or bands:   *
 *  the centre teaches, and the score belongs to the student.             *
 * ====================================================================== */

type Props = {
  content: SpeakeasyContent;
  onBook: () => void;
};

function SkillTabs({ skills }: { skills: SpeakeasyContent["skills"] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /* The gold indicator slides to the selected tab. It is positioned from
     the tab's own measured box rather than an equal-width guess, because
     "Listening" and "Reading" are not the same width in any font. */
  const place = () => {
    const tab = tabRefs.current[active];
    const list = listRef.current;
    if (!tab || !list) return;
    list.style.setProperty("--se-ind-x", `${tab.offsetLeft}px`);
    list.style.setProperty("--se-ind-w", `${tab.offsetWidth}px`);
  };
  useLayoutEffect(place);
  useEffect(() => {
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  });

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = skills.length - 1;
    const next =
      e.key === "ArrowRight"
        ? active === last
          ? 0
          : active + 1
        : e.key === "ArrowLeft"
          ? active === 0
            ? last
            : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const skill = skills[active];
  if (!skill) return null;

  return (
    <div className="se-skills">
      <div
        ref={listRef}
        role="tablist"
        aria-label="The four parts of the IELTS test"
        className="se-tablist"
      >
        {skills.map((s, i) => (
          <button
            key={s.name}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-panel`}
            tabIndex={i === active ? 0 : -1}
            className="se-tab"
            onClick={() => setActive(i)}
            onKeyDown={onKey}
          >
            {s.name}
          </button>
        ))}
        <span className="se-tab-ind" aria-hidden="true" />
      </div>

      {/* keyed on the skill, so the panel re-runs its entrance each time */}
      <div
        key={skill.name}
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${active}`}
        className="se-panel"
        tabIndex={0}
      >
        <p className="lp-body se-panel-summary">{skill.summary}</p>
        <ul className="se-panel-points">
          {skill.points.map((p, i) => (
            <li key={`${i}-${p}`}>{p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TrainerCard({ trainer }: { trainer: SpeakeasyContent["trainer"] }) {
  const tilt = usePointerTilt<HTMLElement>(6);
  const view = useInView<HTMLDivElement>(0.3);

  return (
    <div ref={view.ref} {...view.stateProps} className="se-trainer-wrap">
      <article
        ref={tilt}
        className="se-trainer"
        aria-labelledby="se-trainer-name"
      >
        <div className="ab-arch-frame se-trainer-photo">
          <Picture
            src={asset(trainer.photo)}
            alt={`${trainer.name}, ${trainer.role}`}
            width={720}
            height={900}
            loading="lazy"
            decoding="async"
          />
          {/* the arch, traced in gold around the portrait as it opens */}
          <svg
            className="ab-arch-line"
            viewBox="0 0 100 125"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M1 124V50A49 49 0 0 1 99 50V124" pathLength={1} />
          </svg>
          <span className="se-trainer-badge" aria-hidden="true">
            <SpeakeasyMark size={30} />
          </span>
        </div>

        <div className="se-trainer-body">
          <p className="lp-meta">Meet your trainer</p>
          <h3 id="se-trainer-name" className="se-trainer-name">
            {trainer.name}
          </h3>
          <p className="se-trainer-role">{trainer.role}</p>
          <p className="lp-body se-trainer-bio">{trainer.bio}</p>
          <ul className="se-chips se-chips-dark" aria-label="Teaches">
            {trainer.teaches.map((t, i) => (
              <li key={`${i}-${t}`}>{t}</li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}

export default function SpeakeasySection({ content, onBook }: Props) {
  const intro = useInView<HTMLDivElement>(0.3);

  return (
    <section
      className="lp-section se-sec"
      aria-labelledby="speakeasy-title"
      id="speakeasy"
    >
      <div className="lp-frame lp-grid items-start">
        <div className="col-span-12 lg:col-span-7">
          <div ref={intro.ref} {...intro.stateProps} className="ab-stagger">
            <SpeakeasyLogo size="lg" tone="dark" animate />
            <p className="lp-meta mt-7">{content.eyebrow}</p>
            <h2 id="speakeasy-title" className="lp-head mt-2">
              {content.title}
            </h2>
            <p className="lp-lead lp-soft mt-4">{content.lead}</p>
            <p className="lp-body mt-4">{content.body}</p>

            {/* The course as it is published on the IELTS page, set as
                figures so the shape of the month can be read at a glance. */}
            <dl className="se-facts mt-8">
              {content.facts.map((f, i) => (
                <div key={`${i}-${f.label}`} className="se-fact">
                  <dt>{f.label}</dt>
                  <dd>
                    <CountUp value={f.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <h3 className="se-sub mt-10">How each part of the test is taught</h3>
          <SkillTabs skills={content.skills} />

          <ul className="se-chips mt-8" aria-label="Courses at Speakeasy">
            {content.courses.map((c, i) => (
              <li key={`${i}-${c}`}>{c}</li>
            ))}
          </ul>

          <div className="lp-btn-row mt-8">
            <Link href="/ielts" className="lp-btn">
              See the IELTS course
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="lp-btn lp-btn-quiet"
              onClick={onBook}
            >
              Book a consultation
            </button>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 lg:sticky lg:top-28">
          <TrainerCard trainer={content.trainer} />
        </div>
      </div>
    </section>
  );
}
