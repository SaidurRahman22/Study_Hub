import type { CSSProperties, PointerEvent } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { iconFor, stageOf, type StageKey } from "@/lib/services";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: what we do                                                      *
 *                                                                        *
 *  The business in one glance: three stages of the work as a bento of    *
 *  photo tiles, each listing the real services that sit in it. The       *
 *  services come from the CMS and are sorted by lib/services.ts, the     *
 *  same rules the About and Services pages use, so the three pages       *
 *  cannot disagree about where a service belongs.                        *
 *                                                                        *
 *  Tiles open from their top edge as the section arrives and carry a     *
 *  soft spotlight that follows the pointer.                              *
 * ====================================================================== */

type Service = { id: string; title: string; description: string };

const STAGES: {
  key: StageKey;
  label: string;
  title: string;
  body: string;
  photo: string;
  alt: string;
  href: string;
  cta: string;
}[] = [
  {
    key: "apply",
    label: "Counsel and apply",
    title: "Admissions and documents",
    body: "We match your results and budget to a country, a course and an intake, then prepare the university application, the SOP and the motivation letter.",
    photo: "/images/home/do-apply.jpg",
    alt: "A long, wood-panelled university library",
    href: "/services",
    cta: "Admissions services",
  },
  {
    key: "prepare",
    label: "Prepare",
    title: "IELTS and language training",
    body: "IELTS and Spoken English at Speakeasy, our in-house centre, plus Japanese language preparation. Trained for the score your offer asks for.",
    photo: "/images/home/do-prepare.jpg",
    alt: "A student filling in an exam answer sheet with a pencil",
    href: "/ielts",
    cta: "IELTS at Speakeasy",
  },
  {
    key: "go",
    label: "Fly",
    title: "Visa, bank papers and departure",
    body: "The student visa file, the bank and financial documents an embassy reads, and a briefing before you fly.",
    photo: "/images/home/do-go.jpg",
    alt: "A passport resting on a boarding pass",
    href: "/destinations",
    cta: "Visa rules by country",
  },
];

/** The spotlight: the pointer's position over the tile, as CSS variables. */
const track = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export default function WhatWeDo({
  eyebrow,
  title,
  lead,
  services,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  services: Service[];
}) {
  const head = useInView<HTMLDivElement>(0.3);
  const grid = useInView<HTMLDivElement>(0.12);

  return (
    <section className="lp-section hm-do" aria-labelledby="do-title">
      <div className="lp-frame">
        <div
          ref={head.ref}
          {...head.stateProps}
          className="ab-stagger hm-head hm-head-split"
        >
          <div>
            <p className="lp-meta">{eyebrow}</p>
            <h2 id="do-title" className="lp-head mt-2">
              {title}
            </h2>
          </div>
          <p className="lp-lead lp-soft">{lead}</p>
        </div>

        <div ref={grid.ref} {...grid.stateProps} className="hm-bento">
          {STAGES.map((s, i) => {
            const inStage = services.filter((sv) => stageOf(sv.title) === s.key);
            return (
              <article
                key={s.key}
                className={`hm-tile hm-tile-${i}`}
                style={{ "--i": i } as CSSProperties}
                onPointerMove={track}
                aria-labelledby={`do-${s.key}`}
              >
                <div className="hm-tile-photo">
                  <Picture
                    src={asset(s.photo)}
                    alt={s.alt}
                    width={1200}
                    height={750}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="hm-tile-n" aria-hidden="true">
                    0{i + 1}
                  </span>
                </div>
                <div className="hm-tile-body">
                  <p className="hm-tile-label">{s.label}</p>
                  <h3 id={`do-${s.key}`} className="hm-tile-title">
                    {s.title}
                  </h3>
                  <p className="lp-body lp-soft mt-2">{s.body}</p>
                  {inStage.length > 0 && (
                    <ul className="hm-chips" aria-label={`Services in ${s.title}`}>
                      {inStage.map((sv) => {
                        const Icon = iconFor(sv.title);
                        return (
                          <li key={sv.id} className="hm-chip">
                            <Icon size={15} aria-hidden="true" />
                            {sv.title}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <Link href={s.href} className="hm-tile-link">
                    {s.cta}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <div className="hm-after">
          <p className="lp-body lp-soft">
            {services.length} services, handled by one team that stays on your
            file from start to finish.
          </p>
          <div className="lp-btn-row">
            <Link href="/services" className="lp-btn lp-btn-ink">
              See every service
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/about" className="lp-btn lp-btn-quiet">
              Meet the team
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
