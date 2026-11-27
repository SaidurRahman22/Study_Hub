import { Fragment } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { usePointerTilt } from "@/components/about/usePointerTilt";
import { useScrollProgress } from "./useScrollProgress";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: why us, and what we hold to                                     *
 *                                                                        *
 *  Two sections that used to be two more grids of four panels.           *
 *                                                                        *
 *  WHY US is a numbered list beside the brand's arch: the reasons read   *
 *  as a sequence, the photograph opens upward from its sill as the       *
 *  section arrives and the gold line traces round it.                    *
 *                                                                        *
 *  WHAT WE HOLD TO sets the mission as one large statement whose words   *
 *  light up as you scroll through it, so the one paragraph on the page   *
 *  that is a promise is the one paragraph you cannot skim past. The four *
 *  values sit underneath it. All of the text comes from the CMS.         *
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

export function WhatWeHoldTo({
  mission,
  values,
}: {
  mission: string;
  values: Item[];
}) {
  const statement = useScrollProgress<HTMLParagraphElement>({
    start: 0.9,
    end: 0.45,
  });
  const row = useInView<HTMLUListElement>(0.2);
  const words = mission.split(/\s+/).filter(Boolean);

  return (
    <section className="lp-section hm-hold" aria-labelledby="hold-title">
      <div className="lp-frame">
        <h2 id="hold-title" className="lp-meta hm-hold-k">
          Our mission
        </h2>
        <p
          ref={statement}
          className="hm-hold-statement"
          style={{ "--n": words.length } as React.CSSProperties}
        >
          {words.map((w, i) => (
            <Fragment key={`${w}-${i}`}>
              <span
                className="hm-hold-w"
                style={{ "--i": i } as React.CSSProperties}
              >
                {w}
              </span>{" "}
            </Fragment>
          ))}
        </p>

        <h3 className="hm-hold-sub">What we hold to</h3>
        <ul ref={row.ref} {...row.stateProps} className="hm-values">
          {values.map((v, i) => (
            <li
              key={v.id}
              className="hm-value"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="hm-value-bar" aria-hidden="true" />
              <h4 className="hm-value-title">{v.title}</h4>
              <p className="lp-body lp-soft mt-2">{v.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
