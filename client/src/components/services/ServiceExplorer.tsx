import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import Picture from "@/components/Picture";
import { SpeakeasyMark } from "@/components/SpeakeasyLogo";
import { useInView } from "@/components/about/useInView";
import { asset } from "@/lib/asset";
import { iconFor, taughtAtSpeakeasy } from "@/lib/services";
import "@/styles/about-sections.css";
import "@/styles/services.css";

/* ====================================================================== *
 *  SERVICES: the explorer                                                *
 *                                                                        *
 *  Replaces "Everything we handle, grouped": four equal grey cards of    *
 *  bullet lists, all open at once, which a visitor had to read whole to  *
 *  find the one area they came for. Now the four areas are a list you    *
 *  pick from, and the area you pick fills the panel: its photograph      *
 *  (wiping in), what it is for, and every service in it.                 *
 *                                                                        *
 *  A real WAI-ARIA tab set: vertical on desktop (Up and Down), a row of  *
 *  pills on a phone (Left and Right), Home and End, roving tabindex.     *
 *                                                                        *
 *  The areas and their items come from the CMS. What this file adds is   *
 *  only the picture and the one-line purpose of each area, matched on    *
 *  the area's title, with a neutral fallback for an area added later.   *
 * ====================================================================== */

type Category = { id: string; title: string; items: string[] };

const EXTRAS: { match: RegExp; image: string; alt: string; line: string }[] = [
  {
    match: /language|ielts|english/i,
    image: "/images/slots/answer-sheet.jpg",
    alt: "A student writing answers on an exam paper",
    line: "IELTS, Spoken English and Kids English at Speakeasy, our in-house centre, plus Japanese language preparation.",
  },
  {
    match: /admission|visa/i,
    image: "/images/slots/passport-stamps.jpg",
    alt: "An open passport full of visa stamps",
    line: "From choosing the university to the visa file and the bank papers an embassy reads closely.",
  },
  {
    match: /document/i,
    image: "/images/services/documents.jpg",
    alt: "A hand writing on application papers beside a laptop",
    line: "The motivation letter, the statement of purpose and the application itself, written and checked in-house.",
  },
  {
    match: /work|career|job/i,
    image: "/images/services/career.jpg",
    alt: "A team of young professionals working together around a laptop",
    line: "Routes to work abroad, including the SSW and TITP programmes for Japan, with career counselling along the way.",
  },
];
const FALLBACK = {
  image: "/images/slots/classroom.jpg",
  alt: "A lecturer teaching a class of students",
  line: "Handled by the same team that looks after the rest of your file.",
};
const extraFor = (title: string) =>
  EXTRAS.find((e) => e.match.test(title)) ?? FALLBACK;

export default function ServiceExplorer({
  title,
  lead,
  categories,
  onAsk,
}: {
  /** servicesPage.explorer */
  title: string;
  lead: string;
  categories: Category[];
  onAsk: (topic: string) => void;
}) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const head = useInView<HTMLDivElement>(0.3);
  const body = useInView<HTMLDivElement>(0.15);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = categories.length - 1;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? active === last ? 0 : active + 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? active === 0 ? last : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const cat = categories[active];
  if (!cat) return null;
  const extra = extraFor(cat.title);

  return (
    <section id="explore" className="lp-section sx-sec" aria-labelledby="svc-explore">
      <div className="lp-frame">
        <div ref={head.ref} {...head.stateProps} className="ab-stagger sx-head">
          <p className="lp-meta">Explore</p>
          <h2 id="svc-explore" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{lead}</p>
        </div>

        <div ref={body.ref} {...body.stateProps} className="sx-body">
          <div
            role="tablist"
            aria-label="Service areas"
            aria-orientation="vertical"
            className="sx-tabs"
          >
            {categories.map((c, i) => {
              const Icon = iconFor(c.items[0] ?? c.title);
              return (
                <button
                  key={c.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-tab-${i}`}
                  aria-selected={i === active}
                  aria-controls={`${base}-panel`}
                  tabIndex={i === active ? 0 : -1}
                  className="sx-tab"
                  style={{ "--i": i } as React.CSSProperties}
                  onClick={() => setActive(i)}
                  onKeyDown={onKey}
                >
                  <span className="sx-tab-n" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span className="sx-tab-icon" aria-hidden="true">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="sx-tab-text">
                    <span className="sx-tab-title">{c.title}</span>
                    {/* No per-area count: the areas' items overlap the 12
                        services rather than dividing them, so "4 services"
                        on each of four tabs added up to 16 on a page that
                        says 12 everywhere else. */}
                  </span>
                </button>
              );
            })}
          </div>

          {/* keyed on the area, so the picture and the list re-run their
              entrance every time the selection changes */}
          <div
            key={cat.id}
            role="tabpanel"
            id={`${base}-panel`}
            aria-labelledby={`${base}-tab-${active}`}
            className="sx-panel"
          >
            <span className="sx-photo">
              <Picture
                src={asset(extra.image)}
                alt={extra.alt}
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
              />
              <span className="sx-photo-tag" aria-hidden="true">
                0{active + 1} / 0{categories.length}
              </span>
            </span>

            <div className="sx-panel-body">
              <h3 className="sx-panel-title">{cat.title}</h3>
              <p className="lp-body lp-soft mt-2">{extra.line}</p>

              <ul className="sx-items">
                {cat.items.map((item, i) => (
                  <li key={item} style={{ "--i": i } as React.CSSProperties}>
                    <span className="sx-item-mark" aria-hidden="true">
                      {taughtAtSpeakeasy(item) ? (
                        <SpeakeasyMark size={20} />
                      ) : (
                        <Check size={15} aria-hidden="true" />
                      )}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="lp-btn lp-btn-ink mt-7"
                onClick={() => onAsk(`Services: ${cat.title}`)}
              >
                Ask about {cat.title.toLowerCase()}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
