import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BookOpen, Check, Headphones, Mic, PenLine } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import type { SpeakeasySkill } from "@/components/about/types";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS: the four papers, one at a time                                 *
 *                                                                        *
 *  Four tabs, all always in view (a 2 x 2 grid on a phone, a column on   *
 *  a desktop), and one panel that says what the paper is and how         *
 *  Speakeasy practises it. Above the panel, the whole test as one bar,   *
 *  each paper as wide as its time, with the chosen one lit.             *
 *                                                                        *
 *  What the paper IS is hard-coded: the format belongs to the test's     *
 *  owner, not the office. How it is PRACTISED comes from the CMS         *
 *  (about.speakeasy.skills and ielts.curriculum), the same text the      *
 *  About page shows, so the two pages cannot disagree.                   *
 * ====================================================================== */

type Paper = {
  name: string;
  /** the label under the scale bar */
  short: string;
  minutes: number;
  time: string;
  shape: string;
  body: string;
  Icon: typeof Headphones;
};

const PAPERS: Paper[] = [
  {
    name: "Listening",
    short: "30 min",
    minutes: 30,
    time: "30 minutes",
    shape: "40 questions, 4 recordings",
    body: "Four recordings, played once each: two conversations and two monologues. The same paper whichever version of the test you sit.",
    Icon: Headphones,
  },
  {
    name: "Reading",
    short: "60 min",
    minutes: 60,
    time: "60 minutes",
    shape: "40 questions, 3 sections",
    body: "Academic uses three long passages from journals and books. General Training uses shorter workplace and everyday texts. There is no extra time to transfer answers.",
    Icon: BookOpen,
  },
  {
    name: "Writing",
    short: "60 min",
    minutes: 60,
    time: "60 minutes",
    shape: "2 tasks",
    body: "Task 2 is worth twice Task 1, and it is the one most candidates under-prepare. Academic Task 1 describes a chart or a process; General Training Task 1 is a letter.",
    Icon: PenLine,
  },
  {
    name: "Speaking",
    short: "11 to 14 min",
    minutes: 13,
    time: "11 to 14 minutes",
    shape: "3 parts, with an examiner",
    body: "A real conversation, recorded: an introduction, a long turn from a prompt card, then a discussion. Identical for Academic and General Training.",
    Icon: Mic,
  },
];


export default function PaperExplorer({
  title,
  lead,
  skills,
  curriculum,
}: {
  /** ielts.papers */
  title: string;
  lead: string;
  skills: SpeakeasySkill[];
  curriculum: { title: string; description: string }[];
}) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const view = useInView<HTMLDivElement>(0.2);
  const paper = PAPERS[active];
  const skill = skills.find((s) => s.name.toLowerCase() === paper.name.toLowerCase());
  const focus = curriculum.find((c) => c.title.toLowerCase() === paper.name.toLowerCase());

  /* Arrow keys move between tabs, as the WAI tabs pattern expects. */
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = PAPERS.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (active + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (active - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="lp-section lp-field-step" aria-labelledby="ielts-papers">
      <div ref={view.ref} {...view.stateProps} className="lp-frame">
        <div className="ie-sec-head">
          <p className="lp-meta">The test</p>
          <h2 id="ielts-papers" className="lp-head mt-3">
            {title}
          </h2>
          <p className="lp-body lp-soft mt-4">{lead}</p>
        </div>

        {/* The whole test to scale: each paper as wide as its time, its
            name and minutes UNDER its bar (inside, Speaking could only ever
            show "Speak..."). Speaking stands apart because it is a separate
            sitting. A click on a bar picks that paper; keyboard and screen
            reader users have the real tabs below, so the scale stays hidden
            from assistive tech. */}
        <div className="ie-scale mt-10" aria-hidden="true">
          <div className="ie-scale-head">
            <p className="ie-bar-cap">The test to scale</p>
            <p className="ie-scale-note">
              2 h 30 min in one sitting, Speaking on its own
            </p>
          </div>
          <div className="ie-scale-row">
            {PAPERS.map((p, i) => (
              <span
                key={p.name}
                className="ie-scale-col"
                data-on={i === active ? "true" : undefined}
                style={{ flex: `${p.minutes} 1 0%` } as React.CSSProperties}
                onClick={() => setActive(i)}
              >
                <span className="ie-bar-seg" />
                <span className="ie-bar-label">
                  <span className="ie-bar-name">{p.name}</span>
                  <span className="ie-bar-min">{p.short}</span>
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="ie-ex mt-6">
          <div className="ie-tabs" role="tablist" aria-label="IELTS papers" aria-orientation="vertical">
            {PAPERS.map((p, i) => {
              const on = i === active;
              return (
                <button
                  key={p.name}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  tabIndex={on ? 0 : -1}
                  className="ie-tab"
                  onClick={() => setActive(i)}
                  onKeyDown={onKey}
                >
                  <span className="ie-tab-icon" aria-hidden="true">
                    <p.Icon size={20} />
                  </span>
                  <span className="ie-tab-text">
                    <span className="ie-tab-name">{p.name}</span>
                    <span className="ie-tab-time">{p.time}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="ie-panel"
            role="tabpanel"
            id={`${uid}-panel`}
            aria-labelledby={`${uid}-tab-${active}`}
          >
            {/* keyed, so each choice replays the entrance */}
            <div key={paper.name} className="ie-panel-in">
              <div className="ie-panel-top">
                <h3 className="ie-panel-title">{paper.name}</h3>
                <p className="ie-panel-meta">
                  <span>{paper.time}</span>
                  <span>{paper.shape}</span>
                </p>
              </div>
              <p className="lp-body lp-soft mt-4">{paper.body}</p>

              {(skill || focus) && (
                <div className="ie-practise mt-6">
                  <p className="ie-practise-k">At Speakeasy</p>
                  {skill && <p className="lp-body mt-2">{skill.summary}</p>}
                  {focus && !skill && <p className="lp-body mt-2">{focus.description}</p>}
                  {skill && skill.points.length > 0 && (
                    <ul className="ie-points mt-4">
                      {skill.points.map((pt, i) => (
                        <li key={`${i}-${pt}`} style={{ "--i": i } as React.CSSProperties}>
                          <span className="ie-tick" aria-hidden="true">
                            <Check size={13} strokeWidth={3} />
                          </span>
                          {pt}
                        </li>
                      ))}
                    </ul>
                  )}
                  {focus && skill && (
                    <p className="lp-small lp-soft mt-4">
                      <strong className="ie-focus-k">Class focus:</strong> {focus.description}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
