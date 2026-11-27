import { useState, type PointerEvent } from "react";
import { ArrowRight } from "lucide-react";
import { SpeakeasyMark } from "@/components/SpeakeasyLogo";
import { useInView } from "@/components/about/useInView";
import { iconFor, stageOf, taughtAtSpeakeasy, type StageKey } from "@/lib/services";
import "@/styles/about-sections.css";
import "@/styles/services.css";

/* ====================================================================== *
 *  SERVICES: every service, filterable                                   *
 *                                                                        *
 *  Twelve cards were twelve equal cards. Now they can be narrowed to one *
 *  stage of the journey with a row of filter buttons (a toggle group,    *
 *  aria-pressed, never a clickable div), and the cards that remain deal  *
 *  in again. Each card carries a soft spotlight that follows the pointer *
 *  across it, and opens the consultation already pointed at that        *
 *  service, as before.                                                   *
 *                                                                        *
 *  Stages come from lib/services.ts, the same rules the About page uses. *
 * ====================================================================== */

type Service = { id: string; title: string; description: string };
type Filter = "all" | StageKey;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "prepare", label: "Language" },
  { key: "apply", label: "Admissions and documents" },
  { key: "go", label: "Visa, finance and work" },
];

/** The spotlight: the pointer's position over the card, as CSS variables. */
const track = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export default function ServiceGrid({
  title,
  lead,
  services,
  onAsk,
}: {
  /** servicesPage.grid; `{count}` becomes the number of services */
  title: string;
  lead: string;
  services: Service[];
  onAsk: (topic: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const head = useInView<HTMLDivElement>(0.3);
  const grid = useInView<HTMLDivElement>(0.1);

  const shown =
    filter === "all" ? services : services.filter((s) => stageOf(s.title) === filter);

  return (
    <section className="lp-section sg-sec" aria-labelledby="svc-all">
      <div className="lp-frame">
        <div ref={head.ref} {...head.stateProps} className="ab-stagger sg-head">
          <p className="lp-meta">Every service</p>
          <h2 id="svc-all" className="lp-head mt-2">
            {title.replaceAll("{count}", String(services.length))}
          </h2>
          <p className="lp-lead lp-soft mt-4">
            {lead.replaceAll("{count}", String(services.length))}
          </p>
        </div>

        <p className="sg-filters-label" id="sg-filters-label">
          Filter by stage of the journey
        </p>
        <div className="sg-filters" role="group" aria-labelledby="sg-filters-label">
          {FILTERS.map((f) => {
            const count =
              f.key === "all"
                ? services.length
                : services.filter((s) => stageOf(s.title) === f.key).length;
            return (
              <button
                key={f.key}
                type="button"
                className="sg-filter"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
                <span className="sg-filter-n">{count}</span>
              </button>
            );
          })}
        </div>

        {/* polite announcement of the new count, for screen readers */}
        <p className="sr-only" aria-live="polite">
          Showing {shown.length} of {services.length} services
        </p>

        <div ref={grid.ref} {...grid.stateProps}>
          {/* keyed on the filter: the remaining cards deal in again */}
          <ul key={filter} className="sg-grid">
            {shown.map((s, i) => {
              const Icon = iconFor(s.title);
              const atSpeakeasy = taughtAtSpeakeasy(s.title);
              const n = services.indexOf(s) + 1;
              return (
                <li key={s.id} style={{ "--i": i } as React.CSSProperties}>
                  <button
                    type="button"
                    className="sg-card"
                    onPointerMove={track}
                    onClick={() => onAsk(`Services: ${s.title}`)}
                    aria-label={
                      atSpeakeasy
                        ? `Ask about ${s.title}, taught at Speakeasy`
                        : `Ask about ${s.title}`
                    }
                  >
                    <span className="sg-card-top">
                      <span className="sg-icon" aria-hidden="true">
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <span className="sg-num" aria-hidden="true">
                        {String(n).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="sg-title">{s.title}</span>
                    <span className="sg-desc">{s.description}</span>
                    <span className="sg-foot" aria-hidden="true">
                      {atSpeakeasy ? (
                        <span className="sg-taught">
                          <SpeakeasyMark size={20} />
                          Taught at Speakeasy
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="sg-ask">
                        Ask
                        <ArrowRight size={15} />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
