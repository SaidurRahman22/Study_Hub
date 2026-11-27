import Picture from "@/components/Picture";
import RichText from "@/components/RichText";
import SpeakeasyLogo from "@/components/SpeakeasyLogo";
import { useInView } from "@/components/about/useInView";
import { usePointerTilt } from "@/components/about/usePointerTilt";
import { asset } from "@/lib/asset";
import type { SpeakeasyContent } from "@/components/about/types";
import "@/styles/about-sections.css";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS: Speakeasy and its trainer                                      *
 *                                                                        *
 *  The trainer is read from about.speakeasy, the same CMS block the     *
 *  About and Services pages show, so the three pages cannot disagree    *
 *  about who teaches the course. (Services has its own Speakeasy band,   *
 *  but its button links to /ielts, which would be a link to this page.) *
 *                                                                        *
 *  The portrait sits in the site's arch, opens upward on arrival and     *
 *  tilts with the pointer. No slow zoom on a person: the client has      *
 *  ruled that out. The "what you get" list is the CMS's ielts.whyChooseUs.*
 * ====================================================================== */

type Why = { id: string | number; title: string; description: string };

export default function SpeakeasyTrainer({
  content,
  why,
}: {
  content: SpeakeasyContent;
  why: Why[];
}) {
  const view = useInView<HTMLDivElement>(0.2);
  const tilt = usePointerTilt<HTMLDivElement>(5);
  const t = content.trainer;

  return (
    <section className="lp-field-ink lp-section ie-se" aria-labelledby="ielts-speakeasy">
      <span className="ab-aurora" aria-hidden="true" />
      <div ref={view.ref} {...view.stateProps} className="lp-frame lp-grid items-start relative">
        <div className="col-span-12 lg:col-span-4">
          <figure className="ie-trainer">
            <div ref={tilt} className="ie-trainer-tilt">
              <div className="ab-arch-frame">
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
            </div>
            <figcaption className="ie-trainer-cap">
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </figcaption>
          </figure>
        </div>

        <div className="col-span-12 lg:col-span-8 lg:pl-8 mt-10 lg:mt-0 ab-stagger">
          <SpeakeasyLogo tone="light" size="lg" animate />
          <h2 id="ielts-speakeasy" className="lp-head mt-8">
            Taught at Speakeasy, by {t.name}
          </h2>
          <p className="lp-lead lp-soft mt-4">{content.lead}</p>
          <p className="lp-body ie-bio mt-5">{t.bio}</p>

          {t.teaches.length > 0 && (
            <ul className="ie-chips mt-6" aria-label={`What ${t.name} teaches`}>
              {t.teaches.map((x, i) => (
                <li key={`${i}-${x}`}>{x}</li>
              ))}
            </ul>
          )}

          {why.length > 0 && (
            <div className="mt-10">
              <h3 className="ie-why-title">What the course gives you</h3>
              <ul className="ie-why mt-4">
                {why.map((w) => (
                  <li key={w.id}>
                    <span className="ie-why-mark" aria-hidden="true" />
                    <span>
                      <strong>{w.title}</strong>
                      <RichText as="span" className="ie-why-desc" text={w.description} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
