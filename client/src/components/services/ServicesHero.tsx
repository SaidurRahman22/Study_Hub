import { Link } from "wouter";
import { ArrowDown, ArrowRight } from "lucide-react";
import Picture from "@/components/Picture";
import WordRise from "@/components/WordRise";
import { usePointerVars } from "@/components/usePointerVars";
import { asset } from "@/lib/asset";
import "@/styles/services.css";

/* ====================================================================== *
 *  SERVICES: the opening                                                 *
 *                                                                        *
 *  The old hero was "Our Services" over one classroom photograph. The    *
 *  page's real claim is that every stage is handled in one place, so the *
 *  picture is now that sequence: three photographs dealt like cards,     *
 *  Learn, Apply, Fly, fanning out from a stack as the page opens and     *
 *  shifting with the pointer, each a step further along than the last.  *
 *                                                                        *
 *  The figures strip under it is counted off the CMS, never typed.       *
 * ====================================================================== */

const DECK = [
  {
    src: "/images/slots/classroom.jpg",
    alt: "A lecturer teaching a class of students",
    tag: "Learn",
  },
  {
    src: "/images/slots/library.jpg",
    alt: "A long, wood-panelled university library",
    tag: "Apply",
  },
  {
    src: "/images/slots/paperwork.jpg",
    alt: "A passport resting on a boarding pass",
    tag: "Fly",
  },
];

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function ServicesHero({
  title,
  highlight,
  subtitle,
  serviceCount,
  areaCount,
  onBook,
}: {
  title: string;
  highlight: string;
  subtitle: string;
  serviceCount: number;
  areaCount: number;
  onBook: () => void;
}) {
  const stage = usePointerVars<HTMLDivElement>();

  return (
    <section className="lp-field-ink ab-hero sv2-hero" aria-labelledby="svc-hero">
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-6">
          <p className="ab-eyebrow lp-meta" style={fade(80)}>
            <span className="ab-pip" aria-hidden="true" />
            Our services
          </p>
          <h1 id="svc-hero" className="lp-display ab-title mt-4">
            <WordRise text={title} start={180} />
            <WordRise
              text={highlight}
              start={180 + title.split(/\s+/).length * 55}
              gold
            />
          </h1>
          <p className="lp-lead lp-soft ab-fade mt-5 max-w-[46ch]" style={fade(600)}>
            {subtitle}
          </p>
          <div className="lp-btn-row ab-fade mt-8" style={fade(700)}>
            <button type="button" className="lp-btn" onClick={onBook}>
              Book a consultation
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a href="#explore" className="lp-btn lp-btn-quiet">
              Explore the services
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <p className="lp-small lp-soft ab-fade mt-6" style={fade(800)}>
            Every service is handled by the same team. See{" "}
            <Link href="/about" className="lp-link">
              who that is
            </Link>
            .
          </p>
        </div>

        <div className="col-span-12 lg:col-span-6">
          {/* Decorative: the same three stages are spelled out in words
              further down, so the deck is hidden from assistive tech. */}
          <div ref={stage} className="sv2-deck" aria-hidden="true">
            {DECK.map((card, i) => (
              <figure
                key={card.src}
                className="sv2-card"
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="sv2-card-photo">
                  <Picture
                    src={asset(card.src)}
                    alt=""
                    width={900}
                    height={1125}
                    decoding="async"
                  />
                </span>
                <figcaption className="sv2-card-tag">
                  <span className="sv2-card-n">0{i + 1}</span>
                  {card.tag}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* counted off the CMS, so neither figure can drift from the list */}
      <dl className="ab-strip ab-fade" style={fade(900)}>
        <div className="lp-frame ab-strip-row">
          <div className="ab-stat">
            <dt>Services, start to finish</dt>
            <dd>{serviceCount}</dd>
          </div>
          <div className="ab-stat">
            <dt>Service areas</dt>
            <dd>{areaCount}</dd>
          </div>
          <div className="ab-stat">
            <dt>Team on your file</dt>
            <dd>One</dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
