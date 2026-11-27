import { ArrowDown, ArrowRight } from "lucide-react";
import WordRise from "@/components/WordRise";
import { CountUp } from "@/components/Reveal";
import { usePointerVars } from "@/components/usePointerVars";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES: the opening                                          *
 *                                                                        *
 *  The navy field of the About, Contact and Services heroes, with a      *
 *  departures board beside the headline: one row per destination this   *
 *  page's students went to, counted off the stories themselves, each     *
 *  row flipping into place in turn. It is decorative (the same facts are *
 *  set out in words further down), so it is hidden from assistive tech.  *
 *                                                                        *
 *  The figures on the floor are the office's own published figures,     *
 *  shown at strip size rather than display size, with the country count  *
 *  read from the destination data.                                       *
 * ====================================================================== */

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export type Placement = {
  country: string;
  universities: string[];
  students: number;
};

export default function StoriesHero({
  title,
  highlight,
  subtitle,
  placements,
  figures,
  onBook,
}: {
  title: string;
  highlight: string;
  subtitle: string;
  placements: Placement[];
  figures: { value: string; label: string }[];
  onBook: () => void;
}) {
  const board = usePointerVars<HTMLDivElement>();

  return (
    <section className="lp-field-ink ab-hero st-hero" aria-labelledby="ss-hero">
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-6">
          <p className="ab-eyebrow lp-meta" style={fade(80)}>
            <span className="ab-pip" aria-hidden="true" />
            Student outcomes
          </p>
          <h1 id="ss-hero" className="lp-display ab-title mt-4">
            <WordRise text={title} start={180} />
            <WordRise
              text={highlight}
              start={180 + title.split(/\s+/).length * 55}
              gold
            />
          </h1>
          <p
            className="lp-lead lp-soft ab-fade mt-5 max-w-[46ch]"
            style={fade(560)}
          >
            {subtitle}
          </p>
          <div className="lp-btn-row ab-fade mt-8" style={fade(660)}>
            <button type="button" className="lp-btn" onClick={onBook}>
              Start your application
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a href="#ss-stories" className="lp-btn lp-btn-quiet">
              Read the stories
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        {placements.length > 0 && (
          <div className="col-span-12 lg:col-span-6">
            <div ref={board} className="st-board" aria-hidden="true">
              <div className="st-board-head">
                <span>Destination</span>
                <span>Institution</span>
                <span>Status</span>
              </div>
              {placements.map((p, i) => (
                <div
                  key={p.country}
                  className="st-board-row"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span className="st-board-country">{p.country}</span>
                  <span className="st-board-uni">
                    {p.universities.join(", ")}
                  </span>
                  <span className="st-board-status">
                    <span className="st-board-led" />
                    Placed
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <dl className="ab-strip ab-fade" style={fade(860)}>
        <div className="lp-frame ab-strip-row">
          {figures.map((f) => (
            <div key={f.label} className="ab-stat">
              <dt>{f.label}</dt>
              <dd>
                <CountUp value={f.value} />
              </dd>
            </div>
          ))}
        </div>
      </dl>
    </section>
  );
}
