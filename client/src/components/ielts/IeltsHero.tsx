import { useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import WordRise from "@/components/WordRise";
import RichText from "@/components/RichText";
import BandCalculator from "@/components/BandCalculator";
import SpeakeasyLogo from "@/components/SpeakeasyLogo";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS: the opening                                                    *
 *                                                                        *
 *  The navy field the About, Contact and Services pages open on, with    *
 *  the band calculator as the hero's picture. It is the page's one live  *
 *  tool and the fastest honest answer to the question a visitor arrives  *
 *  with: how far off am I?                                               *
 *                                                                        *
 *  The calculator component itself is not touched. Around it sits a     *
 *  target picker (every option in view, never a sideways scroller) that  *
 *  feeds its `target` prop, so the visitor sets the band their own offer *
 *  asks for instead of being measured against a fixed 7.                *
 *                                                                        *
 *  The figures strip under it reads the course facts from the CMS.       *
 * ====================================================================== */

const TARGETS = [5.5, 6, 6.5, 7, 7.5, 8];

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export type IeltsHeroProps = {
  title: string;
  highlight: string;
  suffix: string;
  description: string;
  cta: string;
  stats: { value: string; label: string }[];
  onEnrol: () => void;
};

export default function IeltsHero({
  title,
  highlight,
  suffix,
  description,
  cta,
  stats,
  onEnrol,
}: IeltsHeroProps) {
  const [target, setTarget] = useState(7);
  const titleWords = title.split(/\s+/).filter(Boolean).length;
  const highWords = highlight.split(/\s+/).filter(Boolean).length;

  return (
    <section className="lp-field-ink ab-hero ie-hero" aria-labelledby="ielts-hero">
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-6">
          <p className="ab-eyebrow lp-meta" style={fade(80)}>
            <span className="ab-pip" aria-hidden="true" />
            IELTS preparation at Speakeasy
          </p>
          <h1 id="ielts-hero" className="lp-display ab-title ie-title mt-4">
            <WordRise text={title} start={180} />
            <WordRise text={highlight} start={180 + titleWords * 55} gold />
            {suffix && (
              <WordRise text={suffix} start={180 + (titleWords + highWords) * 55} />
            )}
          </h1>
          <div className="ab-fade" style={fade(600)}>
            <RichText as="p" className="lp-lead lp-soft mt-5 max-w-[48ch]" text={description} />
          </div>
          <div className="lp-btn-row ab-fade mt-8" style={fade(700)}>
            <button type="button" className="lp-btn" onClick={onEnrol}>
              {cta}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a href="#course" className="lp-btn lp-btn-quiet">
              See the course
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="ie-sign ab-fade mt-8" style={fade(820)}>
            <SpeakeasyLogo tone="light" size="sm" animate />
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 mt-10 lg:mt-0">
          <div className="ie-calc ab-fade" style={fade(450)} id="band">
            <div className="ie-calc-head">
              <p className="ie-calc-title">Band calculator</p>
              <p className="ie-calc-sub">
                Set the band your offer asks for, then move each paper to the
                score you get now.
              </p>
            </div>
            <fieldset className="ie-targets">
              <legend className="ie-targets-legend">Your target band</legend>
              <div className="ie-targets-grid">
                {TARGETS.map((t) => (
                  <label key={t} className="ie-target">
                    <input
                      type="radio"
                      name="ielts-target"
                      value={t}
                      checked={target === t}
                      onChange={() => setTarget(t)}
                    />
                    <span>{t.toFixed(1)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <BandCalculator target={target} tone="ink" />
          </div>
        </div>
      </div>

      {stats.length > 0 && (
        <dl className="ab-strip ab-fade ie-strip" style={fade(900)}>
          <div className="lp-frame ab-strip-row">
            {stats.map((s) => (
              <div className="ab-stat" key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </div>
        </dl>
      )}
    </section>
  );
}
