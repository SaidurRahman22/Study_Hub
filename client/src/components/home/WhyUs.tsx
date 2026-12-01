import { Fragment } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { usePointerTilt } from "@/components/about/usePointerTilt";
import { useCms } from "@/contexts/CmsContext";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/home.css";
import "@/styles/home-mission.css";

/* ====================================================================== *
 *  HOME: why us, and what we hold to                                     *
 *                                                                        *
 *  Two sections that used to be two more grids of four panels.           *
 *                                                                        *
 *  WHY US is a numbered list beside the brand's arch: the reasons read   *
 *  as a sequence, the photograph opens upward from its sill as the       *
 *  section arrives and the gold line traces round it.                    *
 *                                                                        *
 *  WHAT WE HOLD TO is the mission as a short headline and three steps    *
 *  on one gold line, then the values as arch-badged cards (see below).   *
 * ====================================================================== */

type Item = { id: string; title: string; description: string };

export function WhyUs({ title, items }: { title: string; items: Item[] }) {
  const view = useInView<HTMLDivElement>(0.18);
  const tilt = usePointerTilt<HTMLDivElement>(4);

  return (
    <section
      className="lp-section lp-field-step hm-why"
      aria-labelledby="why-title"
    >
      <div
        ref={view.ref}
        {...view.stateProps}
        className="lp-frame lp-grid items-center"
      >
        <div className="col-span-12 lg:col-span-7">
          <div className="ab-stagger">
            <p className="lp-meta">Why us</p>
            <h2 id="why-title" className="lp-head mt-2">
              {title}
            </h2>
          </div>
          <ol className="hm-why-list">
            {items.map((r, i) => (
              <li
                key={r.id}
                className="hm-why-item"
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="hm-why-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="hm-why-title">{r.title}</h3>
                  <p className="lp-body lp-soft mt-1">{r.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/about" className="lp-link lp-body hm-more mt-8">
            More about Study Hub BD
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="col-span-12 lg:col-span-5 hm-why-art">
          <div ref={tilt} className="hm-why-tilt">
            <div className="ab-arch-frame">
              <Picture
                src={asset("/images/home/why-documents.jpg")}
                alt="A student signing an application form beside a laptop"
                width={720}
                height={900}
                loading="lazy"
                decoding="async"
              />
              <svg
                className="ab-arch-line"
                viewBox="0 0 100 125"
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M1 124V50A49 49 0 0 1 99 50V124" pathLength={1} />
              </svg>
            </div>
          </div>
          <p className="hm-why-note">
            The application, the statement of purpose and the bank papers
            are all prepared in the same office.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------------- *
 *  WHAT WE HOLD TO                                                       *
 *                                                                        *
 *  The mission used to be one 33-word sentence set five lines deep. It   *
 *  is now what that sentence already said, taken apart: a short          *
 *  headline (where we take you) and the three promises it made, set as   *
 *  steps on one gold line that ends in the site's arch, the seat abroad. *
 *  The values sit below on the light ground as arch-badged cards, so     *
 *  the section is two different things rather than two similar grids.    *
 *                                                                        *
 *  CMS: `about.missionHeadline` (string) and `about.missionPillars`      *
 *  ([{ title, body }]) are optional; until the admin has them, the       *
 *  defaults below (worded from `about.mission`) are what renders.        *
 *  `about.values` drives the cards and may hold 3 to 6 entries.          *
 * ---------------------------------------------------------------------- */

type Pillar = { title: string; body: string };

const DEFAULT_HEADLINE = "From your first question to a university seat abroad.";
const DEFAULT_PILLARS: Pillar[] = [
  {
    title: "Honest counselling first",
    body: "Before anything is filed, you hear plainly what fits your results and your budget.",
  },
  {
    title: "An application we prepare ourselves",
    body: "Your university application is written and assembled here, in our own office.",
  },
  {
    title: "A visa file we stand behind",
    body: "We only send a visa file we are willing to put our own name to.",
  },
];

function readMission(about: unknown): { headline: string; pillars: Pillar[] } {
  const a = (about ?? {}) as { missionHeadline?: unknown; missionPillars?: unknown };
  const headline =
    typeof a.missionHeadline === "string" && a.missionHeadline.trim()
      ? a.missionHeadline.trim()
      : DEFAULT_HEADLINE;
  const pillars = Array.isArray(a.missionPillars)
    ? (a.missionPillars as unknown[])
        .map((p) => {
          const o = (p ?? {}) as { title?: unknown; body?: unknown };
          return {
            title: typeof o.title === "string" ? o.title.trim() : "",
            body: typeof o.body === "string" ? o.body.trim() : "",
          };
        })
        .filter((p) => p.title)
        .slice(0, 4)
    : [];
  return { headline, pillars: pillars.length ? pillars : DEFAULT_PILLARS };
}

/** A small arch, the brand's doorway: the end of the road, and each value's badge. */
function Arch({ className, scales = false }: { className: string; scales?: boolean }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 48"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={scales ? "M3 48V21A17 17 0 0 1 37 21V48" : "M3 46V21A17 17 0 0 1 37 21V46"}
        pathLength={1}
        vectorEffect={scales ? undefined : "non-scaling-stroke"}
      />
    </svg>
  );
}

export function WhatWeHoldTo({ values }: { mission?: string; values: Item[] }) {
  const { content } = useCms();
  const { headline, pillars } = readMission(content.about);
  const card = useInView<HTMLDivElement>(0.2);
  const list = useInView<HTMLUListElement>(0.15);

  /* The last few words of the headline carry the gold underline: by
     default that is "a university seat abroad", the destination. */
  const words = headline.split(/\s+/).filter(Boolean);
  const markFrom = words.length >= 5 ? words.length - Math.min(4, Math.ceil(words.length / 3)) : words.length;
  const head = words.slice(0, markFrom);
  const mark = words.slice(markFrom);
  let wi = 0;
  const word = (w: string) => {
    const i = wi++;
    return (
      <Fragment key={`${w}-${i}`}>
        <span className="hm-ms-w">
          <span className="hm-ms-wi" style={{ "--i": i } as React.CSSProperties}>
            {w}
          </span>
        </span>{" "}
      </Fragment>
    );
  };

  return (
    <section className="lp-section hm-hold" aria-labelledby="hold-title">
      <div className="lp-frame">
        <div
          ref={card.ref}
          {...card.stateProps}
          className="hm-ms"
          style={{ "--words": words.length } as React.CSSProperties}
        >
          <p className="lp-meta hm-ms-k">Our mission</p>
          <h2 id="hold-title" className="hm-ms-head">
            <span className="sr-only">{headline}</span>
            <span aria-hidden="true">
              {head.map(word)}
              {mark.length > 0 && (
                <span className="hm-ms-mark">{mark.map(word)}</span>
              )}
            </span>
          </h2>

          <div
            className="hm-ms-road"
            style={{ "--n": pillars.length } as React.CSSProperties}
          >
            <Arch className="hm-ms-arch" scales />
            <span className="hm-ms-line" aria-hidden="true">
              <span className="hm-ms-fill" />
            </span>
            <ol className="hm-ms-steps">
              {pillars.map((p, i) => (
                <li
                  key={`${p.title}-${i}`}
                  className="hm-ms-step"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span className="hm-ms-node" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="hm-ms-step-text">
                    <h3 className="hm-ms-step-title">{p.title}</h3>
                    {p.body && <p className="hm-ms-step-body">{p.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
            <Arch className="hm-ms-end" />
          </div>
        </div>

        <div className="hm-ms-vals-head">
          <span className="lp-rule" aria-hidden="true" />
          <h3 className="hm-ms-vals-title">What we hold to</h3>
        </div>
        <ul
          ref={list.ref}
          {...list.stateProps}
          className="hm-ms-vals"
          data-count={values.length}
        >
          {values.map((v, i) => (
            <li
              key={v.id}
              className="hm-ms-val"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="hm-ms-val-badge" aria-hidden="true">
                <Arch className="hm-ms-val-arch" />
                <span className="hm-ms-val-n">{i + 1}</span>
              </span>
              <h4 className="hm-ms-val-title">{v.title}</h4>
              <p className="lp-body lp-soft hm-ms-val-body">{v.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
