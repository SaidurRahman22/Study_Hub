import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Compass, FileCheck2, GraduationCap, PlaneTakeoff } from "lucide-react";
import { useScrollProgress } from "./useScrollProgress";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: how it works                                                    *
 *                                                                        *
 *  Four steps down a gold line that FILLS as you scroll through them,    *
 *  each step lighting as the line reaches it. The heading stays pinned   *
 *  beside the steps on a desktop, so the question ("how does this        *
 *  work?") stays in view while it is answered.                           *
 *                                                                        *
 *  Tied to the scroll position, not played once: scroll back and it     *
 *  rewinds. Under reduced motion, or with no script, the line is full    *
 *  and every step is lit (the CSS default for --p is 1).                 *
 * ====================================================================== */

/* The copy (heading, lead and every step) is home.journey in the CMS. The
 * icons stay here and are dealt out by position, so a step added in the
 * admin takes the next icon in turn. */
const ICONS = [Compass, GraduationCap, FileCheck2, PlaneTakeoff];

export type JourneyContent = {
  eyebrow: string;
  title: string;
  lead: string;
  steps: { title: string; body: string; items: string[] }[];
};

export default function JourneySteps({
  content,
  onBook,
}: {
  content: JourneyContent;
  onBook: () => void;
}) {
  const STEPS = content.steps ?? [];
  const [lit, setLit] = useState(STEPS.length); // finished state by default
  const road = useScrollProgress<HTMLOListElement>({
    start: 0.8,
    end: 0.55,
    onProgress: (p) => {
      const n = Math.min(STEPS.length, Math.floor(p * STEPS.length + 0.35));
      setLit((prev) => (prev === n ? prev : n));
    },
  });

  return (
    <section className="lp-section hm-how" aria-labelledby="how-title">
      <div className="lp-frame lp-grid items-start">
        <div className="col-span-12 lg:col-span-5 hm-how-side">
          <p className="lp-meta">{content.eyebrow}</p>
          <h2 id="how-title" className="lp-head mt-2">
            {content.title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{content.lead}</p>
          <div className="lp-btn-row mt-8">
            <button type="button" className="lp-btn" onClick={onBook}>
              Book a consultation
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <Link href="/services" className="lp-btn lp-btn-quiet">
              How each service works
            </Link>
          </div>
        </div>

        <ol ref={road} className="col-span-12 lg:col-span-7 hm-road">
          <span className="hm-road-line" aria-hidden="true">
            <span className="hm-road-fill" />
          </span>
          {STEPS.map((s, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li
                key={`${i}-${s.title}`}
                className="hm-step"
                data-lit={i < lit ? "true" : undefined}
              >
                <span className="hm-step-node" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div className="hm-step-card">
                  <p className="hm-step-k">Step {i + 1}</p>
                  <h3 className="hm-step-title">{s.title}</h3>
                  <p className="lp-body lp-soft mt-2">{s.body}</p>
                  <ul className="hm-step-items">
                    {(s.items ?? []).map((it, j) => (
                      <li key={`${j}-${it}`}>{it}</li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
