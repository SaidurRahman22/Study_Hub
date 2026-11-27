import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import Picture from "@/components/Picture";
import SpeakeasyLogo from "@/components/SpeakeasyLogo";
import { CountUp } from "@/components/Reveal";
import { useInView } from "@/components/about/useInView";
import { asset } from "@/lib/asset";
import type { SpeakeasyContent } from "@/components/about/types";
import "@/styles/about-sections.css";
import "@/styles/services.css";

/* ====================================================================== *
 *  SERVICES: Speakeasy, featured                                         *
 *                                                                        *
 *  Was a one-line grey band under the category cards. The language       *
 *  centre is the one service no competitor down the road also has, so    *
 *  it gets a field of its own: the logo with its bars rising, the        *
 *  course as figures, and the trainer, read from the same CMS block the  *
 *  About page shows, so the two pages cannot disagree about him.         *
 * ====================================================================== */

export default function SpeakeasyFeature({
  content,
  title,
  lead,
}: {
  content: SpeakeasyContent;
  /** servicesPage.speakeasy */
  title: string;
  lead: string;
}) {
  const view = useInView<HTMLDivElement>(0.3);
  const t = content.trainer;

  return (
    <section className="lp-field-ink lp-section sf-sec" aria-labelledby="svc-speakeasy">
      <span className="ab-aurora" aria-hidden="true" />
      <div ref={view.ref} {...view.stateProps} className="lp-frame lp-grid items-center relative">
        <div className="col-span-12 lg:col-span-7 ab-stagger">
          <SpeakeasyLogo tone="light" size="lg" animate />
          <h2 id="svc-speakeasy" className="lp-head mt-8">
            {title}
          </h2>
          <p className="lp-lead lp-soft mt-4">{lead}</p>
          <dl className="sf-facts mt-8">
            {content.facts.slice(0, 3).map((f, i) => (
              <div key={`${i}-${f.label}`}>
                <dt>{f.label}</dt>
                <dd>
                  <CountUp value={f.value} />
                </dd>
              </div>
            ))}
          </dl>
          <Link href="/ielts" className="lp-btn mt-8">
            See the IELTS course
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="col-span-12 lg:col-span-5 mt-10 lg:mt-0">
          <figure className="sf-trainer">
            <div className="ab-arch-frame sf-trainer-photo">
              <Picture
                src={asset(t.photo)}
                alt={`${t.name}, ${t.role}`}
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
            <figcaption className="sf-trainer-cap">
              <span className="sf-trainer-k">Your trainer</span>
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
