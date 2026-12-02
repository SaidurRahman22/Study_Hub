import { useRef, useState, type KeyboardEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import { useCountries } from "@/lib/countries";
import { placeName } from "@/components/destinations/countryFacts";
import { asset } from "@/lib/asset";
import Picture from "@/components/Picture";
import { initials, ownPhoto, scenesFor, tintFor, type Story } from "./storyData";
import "@/styles/about-sections.css";
import "@/styles/stories.css";

/* ====================================================================== *
 *  SUCCESS STORIES: one story at a time, every student in view           *
 *                                                                        *
 *  A featured story, large, with the full list of students beside it as  *
 *  a real tab list: click a name, or use the arrow keys, Home and End,   *
 *  and the story beside it changes. Previous and next buttons sit under  *
 *  the story for anyone reading straight through. Nothing advances on    *
 *  its own.                                                              *
 *                                                                        *
 *  On a phone the names become a two-column grid above the story, so     *
 *  every student is visible at once and nothing scrolls sideways.        *
 *                                                                        *
 *  A quote is shown as a quote: the words, then who said them and where  *
 *  they went. Nothing here is added to what the CMS holds.               *
 *                                                                        *
 *  The picture beside the quote, in order of preference: the student's   *
 *  own photo (only a first-party one, see ownPhoto), else a photograph   *
 *  of the country they went to (destinationImage), else a drawn scene.   *
 *  A place photo is labelled with the place, so it never reads as the    *
 *  student.                                                              *
 * ====================================================================== */

export default function StoryExplorer({
  title,
  lead,
  stories,
}: {
  /** successPage.explorer */
  title: string;
  lead: string;
  stories: Story[];
}) {
  const COUNTRIES = useCountries();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const view = useInView<HTMLDivElement>(0.15);
  const scenes = scenesFor(stories);
  const n = stories.length;

  const select = (i: number, focus = false) => {
    const next = ((i % n) + n) % n;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: n - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      select(keys[e.key], true);
    }
  };

  if (!n) return null;
  const s = stories[active];
  const photo = ownPhoto(s.image);
  const place = photo ? null : ownPhoto(s.destinationImage);
  const tint = tintFor(s.name);
  const guide = COUNTRIES.find(
    (c) => c.name.toLowerCase() === s.country.toLowerCase(),
  );

  return (
    <section
      id="ss-stories"
      className="lp-section st-explore"
      aria-labelledby="ss-stories-title"
    >
      <div className="lp-frame">
        <div ref={view.ref} {...view.stateProps}>
          <div className="ab-stagger st-head">
            <p className="lp-meta">Featured students</p>
            <h2 id="ss-stories-title" className="lp-head mt-2">
              {title}
            </h2>
            <p className="lp-lead lp-soft mt-4">{lead}</p>
          </div>

          <div className="st-explore-grid">
            <div
              className="st-tabs"
              role="tablist"
              aria-label="Students"
              aria-orientation="vertical"
              onKeyDown={onKey}
            >
              {stories.map((st, i) => {
                const t = tintFor(st.name);
                return (
                  <button
                    key={st.id}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`st-tab-${st.id}`}
                    aria-selected={i === active}
                    aria-controls="st-panel"
                    tabIndex={i === active ? 0 : -1}
                    className="st-tab"
                    style={{ "--i": i } as React.CSSProperties}
                    onClick={() => select(i)}
                  >
                    {ownPhoto(st.image) ? (
                      <img
                        src={asset(ownPhoto(st.image) as string)}
                        alt=""
                        width={36}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        className="st-tab-mono st-tab-face"
                      />
                    ) : (
                      <span
                        className="st-tab-mono"
                        aria-hidden="true"
                        style={{ background: t.bg, color: t.fg }}
                      >
                        {initials(st.name)}
                      </span>
                    )}
                    <span className="st-tab-text">
                      <span className="st-tab-name">{st.name}</span>
                      <span className="st-tab-where">{st.country}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              id="st-panel"
              role="tabpanel"
              aria-labelledby={`st-tab-${s.id}`}
              className="st-panel"
              tabIndex={0}
            >
              <figure key={s.id} className="st-story">
                {photo || place ? (
                  <div
                    className="st-scene st-scene-photo"
                    data-kind={photo ? "student" : "place"}
                  >
                    <Picture
                      src={asset((photo ?? place) as string)}
                      alt={
                        photo
                          ? `${s.name} with the visa for ${s.country}`
                          : `${guide ? placeName(guide) : s.country}, where ${s.name} went to study`
                      }
                      width={720}
                      height={540}
                      decoding="async"
                    />
                    <span className="st-scene-tag" aria-hidden="true">
                      {photo ? "Visa day" : guide ? placeName(guide) : s.country}
                    </span>
                  </div>
                ) : (
                  <div className="st-scene" aria-hidden="true">
                    <img
                      src={asset(`/images/illustrations/${scenes[active]}.svg`)}
                      alt=""
                      width={720}
                      height={405}
                      decoding="async"
                    />
                  </div>
                )}
                <div className="st-story-body">
                  <Quote
                    size={30}
                    aria-hidden="true"
                    className="st-story-mark"
                  />
                  <blockquote
                    className="st-story-quote"
                    data-long={s.quote.length > 160 ? "true" : undefined}
                  >
                    {s.quote}
                  </blockquote>
                  <figcaption className="st-story-by">
                    {photo ? (
                      <img
                        src={asset(photo)}
                        alt=""
                        width={52}
                        height={52}
                        loading="lazy"
                        decoding="async"
                        className="st-story-face"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="st-story-mono"
                        style={{ background: tint.bg, color: tint.fg }}
                      >
                        {initials(s.name)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="st-story-name">{s.name}</span>
                      <span className="st-story-uni">
                        {s.university}
                        {s.country ? `, ${s.country}` : ""}
                      </span>
                    </span>
                  </figcaption>
                </div>
              </figure>

              <div className="st-panel-foot">
                <div className="st-steppers">
                  <button
                    type="button"
                    className="st-round"
                    onClick={() => select(active - 1)}
                    aria-label="Previous student"
                  >
                    <ArrowLeft size={18} aria-hidden="true" />
                  </button>
                  <span className="st-count" aria-live="polite">
                    {active + 1} of {n}
                  </span>
                  <button
                    type="button"
                    className="st-round"
                    onClick={() => select(active + 1)}
                    aria-label="Next student"
                  >
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </div>
                {guide && (
                  <Link
                    href={`/destinations/${guide.slug}`}
                    className="lp-link st-guide"
                  >
                    Studying in {placeName(guide)}: the guide
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
