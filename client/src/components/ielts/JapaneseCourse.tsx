import { Link } from "wouter";
import { ArrowRight, Check } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS page: Japanese language preparation                             *
 *                                                                        *
 *  The office offers Japanese courses and the CMS holds a `japanese`     *
 *  block for them. Whether Speakeasy itself teaches them is NOT          *
 *  confirmed (about.speakeasy.courses lists no Japanese), so the copy    *
 *  stays neutral. This shows the heading and intro (programTitle,        *
 *  programDescription), the feature list and the levels from that        *
 *  block. Its `whyChooseUs` list is NOT shown: it                        *
 *  claims native instructors and recognised certificates, which nobody   *
 *  has confirmed, and this page does not repeat unverified claims.      *
 *  Rendered only when the block exists and has something to show.       *
 * ====================================================================== */

export type JapaneseContent = {
  programTitle?: string;
  programDescription?: string;
  courseStats?: { classes?: string; perWeek?: string };
  courseFeatures?: string[];
  levels?: { id: string | number; level: string; duration: string; description: string }[];
};

export default function JapaneseCourse({
  content,
  onAsk,
}: {
  content?: JapaneseContent;
  onAsk: () => void;
}) {
  const view = useInView<HTMLDivElement>(0.2);
  const levels = content?.levels ?? [];
  const features = content?.courseFeatures ?? [];
  if (!content || (levels.length === 0 && features.length === 0)) return null;

  return (
    <section className="lp-section" aria-labelledby="ielts-japanese">
      <div ref={view.ref} {...view.stateProps} className="lp-frame lp-grid items-start">
        <div className="col-span-12 lg:col-span-5 ab-stagger">
          <p className="lp-meta">Also at Study Hub BD</p>
          <h2 id="ielts-japanese" className="lp-head mt-3">
            {content.programTitle || "Japanese language courses"}
          </h2>
          {content.programDescription && (
            <p className="lp-body lp-soft mt-4">{content.programDescription}</p>
          )}
          {features.length > 0 && (
            <ul className="ie-ticks mt-6">
              {features.map((f, i) => (
                <li key={`${i}-${f}`}>
                  <span className="ie-tick" aria-hidden="true">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          )}
          <div className="lp-btn-row mt-8">
            <button type="button" className="lp-btn" onClick={onAsk}>
              Ask about Japanese
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <Link href="/destinations/japan" className="lp-btn lp-btn-quiet">
              Study in Japan
            </Link>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-7 lg:pl-8 mt-10 lg:mt-0">
          <figure className="ie-photo ie-photo-jp">
            <Picture
              src={asset("/images/slots/japanese-signage.jpg")}
              alt="A station sign in Tokyo written in Japanese and English"
              width={1200}
              height={812}
              loading="lazy"
              decoding="async"
            />
          </figure>
          {levels.length > 0 && (
            <ul className="ie-levels mt-4">
              {levels.map((l, i) => (
                <li key={l.id} style={{ "--i": i } as React.CSSProperties}>
                  <span className="ie-level-name">{l.level}</span>
                  <span className="ie-level-time">{l.duration}</span>
                  <span className="ie-level-desc">{l.description}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
