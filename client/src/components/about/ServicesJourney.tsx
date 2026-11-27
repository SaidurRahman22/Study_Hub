import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import Picture from "@/components/Picture";
import { asset } from "@/lib/asset";
import { iconFor, stageOf, type StageKey } from "@/lib/services";
import { useInView } from "./useInView";
import "@/styles/about-sections.css";

/* ====================================================================== *
 *  WHAT WE DO, as a journey                                              *
 *                                                                        *
 *  It was twelve bullet points in two columns: every service the same    *
 *  weight, in the order they were typed into the CMS, so "Bank Support"  *
 *  sat beside "Smart Kids English" and nothing said how they connect.    *
 *                                                                        *
 *  The idea of this page is "the whole way", so the list is now laid out *
 *  as the way: three stages, Prepare, Apply, Go, joined by a gold line   *
 *  that draws itself across them, each holding the services that belong  *
 *  to it. A student can find where they are and see what comes next.     *
 *                                                                        *
 *  Which stage a service belongs to, and its icon, come from            *
 *  lib/services.ts, shared with the Services page, so the two pages      *
 *  always agree on where a service sits.                                 *
 * ====================================================================== */

type Service = { id: string; title: string; description: string };

const STAGES: {
  key: StageKey;
  label: string;
  title: string;
  line: string;
}[] = [
  {
    key: "prepare",
    label: "Prepare",
    title: "Language and test preparation",
    // Not "all taught at Speakeasy": Japanese sits in this stage and is not
    // confirmed as a Speakeasy course (the centre is published as "IELTS
    // and English"). Say only what is published.
    line: "IELTS and English at Speakeasy, our in-house centre, plus Japanese language preparation.",
  },
  {
    key: "apply",
    label: "Apply",
    title: "Admissions and documents",
    line: "The right course, the right university, the right papers.",
  },
  {
    key: "go",
    label: "Go",
    title: "Visa, finance and work",
    line: "The file an embassy reads, prepared and checked in-house.",
  },
];

function group(services: Service[]) {
  return STAGES.map((stage) => ({
    ...stage,
    items: services.filter((s) => stageOf(s.title) === stage.key),
  }));
}

export default function ServicesJourney({
  services,
  content,
}: {
  services: Service[];
  /** about.servicesJourney; `{count}` in the lead becomes the number of services */
  content: { eyebrow: string; title: string; lead: string };
}) {
  const head = useInView<HTMLDivElement>(0.3);
  const road = useInView<HTMLOListElement>(0.12);
  const stages = group(services);
  let n = 0; // running number across all stages, 01 to 12

  return (
    <section className="lp-section sv-sec" aria-labelledby="work-title">
      <div className="lp-frame">
        <div className="lp-grid items-end">
          <div
            ref={head.ref}
            {...head.stateProps}
            className="col-span-12 lg:col-span-7 ab-stagger"
          >
            <p className="lp-meta">{content.eyebrow}</p>
            <h2 id="work-title" className="lp-head mt-2">
              {content.title}
            </h2>
            <p className="lp-lead lp-soft mt-4">
              {content.lead.replaceAll("{count}", String(services.length))}
            </p>
            <Link href="/services" className="sv-more mt-6">
              What each service involves
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          {/* the picture stays, without its caption */}
          <div className="col-span-12 lg:col-span-5">
            <span className="lp-media sv-photo block w-full">
              <Picture
                src={asset("/images/slots/classroom.jpg")}
                alt="Students in a bright university classroom with their lecturer"
                width={900}
                height={1200}
                loading="lazy"
                decoding="async"
                className="lp-drift"
              />
            </span>
          </div>
        </div>

        <ol
          ref={road.ref}
          {...road.stateProps}
          className="sv-road"
          aria-label="Our services, by stage"
        >
          {stages.map((stage, si) => (
            <li
              key={stage.key}
              className="sv-stage"
              style={{ "--s": si } as React.CSSProperties}
            >
              <div className="sv-stage-head">
                <span className="sv-node" aria-hidden="true">
                  {String(si + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="sv-stage-label">
                    Stage {si + 1}: {stage.label}
                  </p>
                  <h3 className="sv-stage-title">{stage.title}</h3>
                  <p className="sv-stage-line">{stage.line}</p>
                </div>
              </div>

              <ul className="sv-list">
                {stage.items.map((s) => {
                  n += 1;
                  const Icon = iconFor(s.title);
                  return (
                    <li
                      key={s.id}
                      className="sv-card"
                      style={{ "--i": n } as React.CSSProperties}
                    >
                      <span className="sv-icon" aria-hidden="true">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="sv-card-text">
                        <span className="sv-card-title">{s.title}</span>
                        <span className="sv-card-desc">{s.description}</span>
                      </span>
                      <span className="sv-num" aria-hidden="true">
                        {String(n).padStart(2, "0")}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
