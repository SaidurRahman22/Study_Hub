import { useState } from "react";
import { Pause, Play, Quote } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES: in their own words                                   *
 *                                                                        *
 *  The testimonials that came without a name, as a slow ribbon of quote  *
 *  cards drifting right to left. It stops whenever someone wants to      *
 *  read:                                                                 *
 *    - the mouse is over it (hover),                                     *
 *    - a finger taps it (a tap toggles; tap again to carry on),          *
 *    - keyboard focus is inside it,                                      *
 *    - the Pause button (WCAG 2.2.2: moving content can be stopped).     *
 *  With reduced motion it never moves: the cards become a row that       *
 *  scrolls by hand, snapping card by card.                               *
 *                                                                        *
 *  The loop is seamless because the list is laid out twice and the      *
 *  track slides exactly one copy's width; the second copy is hidden from *
 *  screen readers and from the tab order, so each quote is read once.    *
 * ====================================================================== */

type Testimonial = { id: string; quote: string; author: string };

/** Enough copies in one loop that a wide screen never sees the end. */
function loopOf(items: Testimonial[]) {
  const reps = Math.max(1, Math.ceil(6 / items.length));
  return Array.from({ length: reps }, () => items).flat();
}

export default function QuoteWall({
  title,
  lead,
  items,
}: {
  /** successPage.wall */
  title: string;
  lead: string;
  items: Testimonial[];
}) {
  const view = useInView<HTMLDivElement>(0.12);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  if (!items.length) return null;

  const loop = loopOf(items);
  const stopped = paused || held;

  const card = (t: Testimonial, key: string, hidden: boolean) => (
    <li key={key} className="st-q" aria-hidden={hidden || undefined}>
      <figure className="st-q-fig">
        <Quote size={22} aria-hidden="true" className="st-q-mark" />
        <blockquote className="st-q-text">{t.quote}</blockquote>
        <figcaption className="st-q-by">
          <span className="st-q-dot" aria-hidden="true" />
          {t.author}
        </figcaption>
      </figure>
    </li>
  );

  return (
    <section
      className="lp-section lp-field-step st-wall-sec"
      aria-labelledby="ss-says"
    >
      <div ref={view.ref} {...view.stateProps}>
        <div className="lp-frame">
          <div className="ab-stagger st-q-head">
            <div>
              <p className="lp-meta">Testimonials</p>
              <h2 id="ss-says" className="lp-head mt-2">
                {title}
              </h2>
              <p className="lp-body lp-soft mt-3 max-w-[52ch]">{lead}</p>
            </div>
            <button
              type="button"
              className="st-q-toggle"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? (
                <Play size={16} aria-hidden="true" />
              ) : (
                <Pause size={16} aria-hidden="true" />
              )}
              {paused ? "Play" : "Pause"}
            </button>
          </div>
        </div>

        <div
          className="st-ribbon"
          role="region"
          aria-label="Testimonials. Moves slowly; hover, focus or tap to stop it."
          tabIndex={0}
          data-stopped={stopped || undefined}
          style={{ "--dur": `${loop.length * 9}s` } as React.CSSProperties}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") setHeld((h) => !h);
          }}
        >
          <div className="st-ribbon-track">
            <ul className="st-ribbon-set" aria-label="Testimonials">
              {loop.map((t, i) =>
                card(t, `a-${t.id}-${i}`, i >= items.length),
              )}
            </ul>
            <ul className="st-ribbon-set st-ribbon-copy" aria-hidden="true">
              {loop.map((t, i) => card(t, `b-${t.id}-${i}`, true))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
