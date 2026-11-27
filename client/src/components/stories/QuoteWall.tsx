import { useInView } from "@/components/about/useInView";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES: in their own words                                   *
 *                                                                        *
 *  The testimonials that came without a name, set as a wall of quotes    *
 *  of different weights rather than four equal boxes: the first is set   *
 *  large, the rest flow round it in columns. Each card rises in turn and *
 *  its gold rule draws as the wall arrives.                              *
 * ====================================================================== */

type Testimonial = { id: string; quote: string; author: string };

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
  if (!items.length) return null;

  return (
    <section
      className="lp-section lp-field-step st-wall-sec"
      aria-labelledby="ss-says"
    >
      <div ref={view.ref} {...view.stateProps} className="lp-frame">
        <div className="ab-stagger st-head">
          <p className="lp-meta">Testimonials</p>
          <h2 id="ss-says" className="lp-head mt-2">
            {title}
          </h2>
          <p className="lp-body lp-soft mt-4 max-w-[54ch]">{lead}</p>
        </div>

        <ul className="st-wall">
          {items.map((t, i) => (
            <li
              key={t.id}
              className={`st-note${i === 0 ? " st-note-lead" : ""}`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <figure className="m-0">
                <span className="st-note-rule" aria-hidden="true" />
                <blockquote className="st-note-quote">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="st-note-by">{t.author}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
