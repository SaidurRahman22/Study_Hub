import { useEffect, useRef, useState } from "react";
import { Compass, FileCheck2, PlaneTakeoff } from "lucide-react";
import "@/styles/services.css";

/* ====================================================================== *
 *  SERVICES: how it works, driven by the scroll                          *
 *                                                                        *
 *  Three stages joined by a gold line that FILLS as the reader scrolls   *
 *  through the section, each stage lighting up as the line reaches it:   *
 *  the reader moves the journey forward by reading it. Tied to scroll    *
 *  position rather than played once, so scrolling back up rewinds it.    *
 *                                                                        *
 *  One passive scroll listener, coalesced onto rAF, writing a single CSS *
 *  variable; the stages read their lit state from it in CSS. Under       *
 *  reduced motion the line is simply full and every stage lit.           *
 * ====================================================================== */

const STAGES = [
  {
    icon: Compass,
    title: "Counselling",
    body: "We work out which country, course and intake fit your results and your budget, and say so honestly before any fee is paid.",
  },
  {
    icon: FileCheck2,
    title: "Preparation",
    body: "Language classes, with IELTS and English at Speakeasy. Then the application, the motivation letter and the statement of purpose.",
  },
  {
    icon: PlaneTakeoff,
    title: "Visa and departure",
    body: "The student visa file, the bank and financial documents the embassy reads, and the steps before you fly once the visa is granted.",
  },
];

export default function HowItWorks({
  title,
  lead,
}: {
  /** servicesPage.howItWorks */
  title: string;
  lead: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(STAGES.length); // finished state by default

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof matchMedia !== "function") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the section's top reaches 75% down the screen,
      // 1 when its bottom is 60% of the way up it
      const start = vh * 0.75;
      const span = r.height + vh * 0.15;
      const p = Math.min(1, Math.max(0, (start - r.top) / span));
      el.style.setProperty("--sv-p", p.toFixed(3));
      setLit(p >= 0.82 ? 3 : p >= 0.48 ? 2 : p >= 0.12 ? 1 : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="lp-section lp-field-step hw-sec"
      aria-labelledby="svc-flow"
    >
      <div className="lp-frame">
        <div className="hw-head">
          <p className="lp-meta">How it works</p>
          <h2 id="svc-flow" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{lead}</p>
        </div>

        <ol className="hw-road">
          <span className="hw-line" aria-hidden="true">
            <span className="hw-line-fill" />
          </span>
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            return (
              <li
                key={s.title}
                className="hw-stage"
                data-lit={i < lit ? "true" : undefined}
              >
                <span className="hw-node" aria-hidden="true">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <p className="hw-step">Stage {i + 1}</p>
                <h3 className="hw-title">{s.title}</h3>
                <p className="lp-body lp-soft mt-2">{s.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
