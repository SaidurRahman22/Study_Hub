import { useState, type KeyboardEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import "@/styles/about-sections.css";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: what students say, and where they landed                        *
 *                                                                        *
 *  The quotes are one at a time, large, with real controls: previous     *
 *  and next buttons, a numbered button per quote, and the arrow keys     *
 *  while focus is anywhere in the carousel. It never advances on its     *
 *  own; a quote that moves while you read it is a quote you cannot read. *
 *                                                                        *
 *  Beside it, the students the office has placed, read from the CMS.     *
 *  A student is a monogram: this site shows no face it does not own.     *
 * ====================================================================== */

type Quote = { id: string; quote: string; author: string };
type Story = { id: string; name: string; university: string; country: string };

function initials(name: string) {
  return name
    .replace(/^(Md\.?|Mohammad|Muhammad)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function StudentVoices({
  title,
  quotes,
  stories,
}: {
  title: string;
  quotes: Quote[];
  stories: Story[];
}) {
  const [i, setI] = useState(0);
  const view = useInView<HTMLDivElement>(0.2);
  const n = quotes.length;
  const go = (to: number) => setI(((to % n) + n) % n);
  const q = quotes[i];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(i + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(i - 1);
    }
  };

  if (!n && !stories.length) return null;

  return (
    <section
      className="lp-field-ink lp-section hm-voices"
      aria-labelledby="voices-title"
    >
      <span className="ab-weave" aria-hidden="true" />
      <div
        ref={view.ref}
        {...view.stateProps}
        className="lp-frame lp-grid relative items-start"
      >
        <div className="col-span-12 lg:col-span-7">
          <div className="ab-stagger">
            <p className="lp-meta">Students</p>
            <h2 id="voices-title" className="lp-head mt-2">
              {title}
            </h2>
          </div>

          {n > 0 && (
            <div
              className="hm-carousel"
              role="region"
              aria-roledescription="carousel"
              aria-label="Student testimonials"
              onKeyDown={onKey}
            >
              <div className="hm-quote-stage" aria-live="polite">
              <figure
                key={q.id}
                className="hm-quote"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
              >
                <span className="hm-quote-mark" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote className="hm-quote-text">{q.quote}</blockquote>
                <figcaption className="hm-quote-by">{q.author}</figcaption>
              </figure>
              </div>

              <div className="hm-carousel-ctl">
                <button
                  type="button"
                  className="hm-round"
                  onClick={() => go(i - 1)}
                  aria-label="Previous testimonial"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <div className="hm-dots" role="group" aria-label="Choose a testimonial">
                  {quotes.map((t, k) => (
                    <button
                      key={t.id}
                      type="button"
                      className="hm-dot"
                      aria-label={`Testimonial ${k + 1}`}
                      aria-current={k === i ? "true" : undefined}
                      onClick={() => go(k)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="hm-round"
                  onClick={() => go(i + 1)}
                  aria-label="Next testimonial"
                >
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <span className="hm-count" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(n).padStart(2, "0")}
                </span>
              </div>
            </div>
          )}
        </div>

        {stories.length > 0 && (
          <div className="col-span-12 lg:col-span-5 hm-landed">
            <h3 className="hm-landed-title">Where they landed</h3>
            <ul className="hm-landed-list">
              {stories.map((s, k) => (
                <li
                  key={s.id}
                  className="hm-landed-item"
                  style={{ "--i": k } as React.CSSProperties}
                >
                  <span className="hm-mono" aria-hidden="true">
                    {initials(s.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="hm-landed-name">{s.name}</span>
                    <span className="hm-landed-uni">
                      {s.university}
                      {s.country ? `, ${s.country}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Link href="/success-stories" className="lp-link lp-body hm-more mt-6">
              Read their stories
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
