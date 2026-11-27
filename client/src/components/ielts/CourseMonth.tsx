import { Check, ClipboardCheck } from "lucide-react";
import RichText from "@/components/RichText";
import { CountUp } from "@/components/Reveal";
import { useInView } from "@/components/about/useInView";
import "@/styles/about-sections.css";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS: the one-month course, drawn as the month it is                 *
 *                                                                        *
 *  "12 classes, 3 a week" is easier to believe as a calendar than as a   *
 *  sentence. Four weeks, three classes in each, lighting up in order as  *
 *  the section scrolls in, and the mock test set apart beneath them.    *
 *  The mock test is deliberately NOT pinned to a week: the published     *
 *  fact is that there is one, not when it is sat.                        *
 *                                                                        *
 *  Every number comes from the CMS (ielts.courseStats), so the drawing   *
 *  follows the figures if the office changes the course.                 *
 * ====================================================================== */

export default function CourseMonth({
  title,
  description,
  classes,
  perWeek,
  mockTests,
  features,
}: {
  title: string;
  description: string;
  classes: number;
  perWeek: number;
  mockTests: number;
  features: string[];
}) {
  const view = useInView<HTMLDivElement>(0.25);
  const total = Math.max(0, Math.min(classes, 40));
  const week = Math.max(1, perWeek);
  const weeks = Math.ceil(total / week);

  return (
    <section className="lp-section" id="course" aria-labelledby="ielts-course">
      <div ref={view.ref} {...view.stateProps} className="lp-frame lp-grid items-start">
        <div className="col-span-12 lg:col-span-5 ab-stagger">
          <p className="lp-meta">The course</p>
          <h2 id="ielts-course" className="lp-head mt-3">
            {title}
          </h2>
          <RichText as="p" className="lp-body lp-soft mt-4" text={description} />

          <dl className="ie-figs mt-8">
            <div>
              <dt>Classes in all</dt>
              <dd>
                <CountUp value={String(classes)} />
              </dd>
            </div>
            <div>
              <dt>Classes a week</dt>
              <dd>
                <CountUp value={String(perWeek)} />
              </dd>
            </div>
            {mockTests > 0 && (
              <div>
                <dt>{mockTests === 1 ? "Full mock test" : "Full mock tests"}</dt>
                <dd>
                  <CountUp value={String(mockTests)} />
                </dd>
              </div>
            )}
          </dl>

          {features.length > 0 && (
            <ul className="ie-ticks mt-8">
              {features.map((f, i) => (
                <li key={`${i}-${f}`}>
                  <span className="ie-tick" aria-hidden="true">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="col-span-12 lg:col-span-7 lg:pl-6 mt-10 lg:mt-0">
          {/* The month, as a picture of itself. The same facts are in the
              text and figures beside it, so it is decorative to a screen
              reader; the caption gives the one-line summary. */}
          <figure className="ie-month">
            <div className="ie-month-grid" aria-hidden="true">
              {Array.from({ length: weeks }, (_, w) => (
                <div className="ie-week" key={w}>
                  <span className="ie-week-label">Week {w + 1}</span>
                  <div className="ie-week-row" style={{ "--per": week } as React.CSSProperties}>
                    {Array.from({ length: week }, (_, d) => {
                      const n = w * week + d + 1;
                      if (n > total) return <span key={d} className="ie-class ie-class-empty" />;
                      return (
                        <span
                          key={d}
                          className="ie-class"
                          style={{ "--i": n - 1 } as React.CSSProperties}
                        >
                          <span className="ie-class-k">Class</span>
                          <span className="ie-class-n">{n}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            {mockTests > 0 && (
              <div
                className="ie-mock"
                aria-hidden="true"
                style={{ "--i": total } as React.CSSProperties}
              >
                <ClipboardCheck size={22} />
                <span>
                  <strong>
                    {mockTests === 1 ? "One full mock test" : `${mockTests} full mock tests`}
                  </strong>
                  <span>A full practice test, included in the course</span>
                </span>
              </div>
            )}
            <figcaption className="ie-month-cap">
              {total} classes over {weeks} weeks, {week} a week
              {mockTests > 0 ? `, with ${mockTests === 1 ? "one mock test" : `${mockTests} mock tests`}` : ""}.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
