import { Link } from "wouter";
import {
  ArrowRight,
  BookOpenCheck,
  Compass,
  Globe2,
  GraduationCap,
  Home,
  MessageCircle,
  Users,
} from "lucide-react";
import WordRise from "@/components/WordRise";
import { countWord, useCountries } from "@/lib/countries";
import "@/styles/legal.css";

/* ====================================================================== *
 *  404                                                                   *
 *                                                                        *
 *  Small, on-brand and useful: the navy field, the brand's arch drawn    *
 *  round the number, one plain sentence, and the six places a visitor    *
 *  was most likely looking for. Also rendered by the legal template      *
 *  when a document key does not exist.                                   *
 * ====================================================================== */

const PLACES = [
  { href: "/services", title: "Services", sub: "Admissions, visas and bank papers", icon: Compass },
  { href: "/destinations", title: "Destinations", sub: "{Count} countries, compared", icon: Globe2 },
  { href: "/ielts", title: "IELTS at Speakeasy", sub: "Our in-house English centre", icon: BookOpenCheck },
  { href: "/success-stories", title: "Success stories", sub: "Where our students went", icon: GraduationCap },
  { href: "/about", title: "About us", sub: "The team on your file", icon: Users },
  { href: "/contact", title: "Contact", sub: "Call, WhatsApp or visit", icon: MessageCircle },
];

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function NotFound() {
  const count = countWord(useCountries().length);
  const Count = count.charAt(0).toUpperCase() + count.slice(1);
  return (
    <div className="lp">
      <section className="lp-field-ink nf" aria-labelledby="nf-title">
        <span className="ab-aurora" aria-hidden="true" />
        <span className="ab-weave" aria-hidden="true" />
        <div className="lp-frame nf-inner">
          <div>
            <p className="ab-eyebrow lp-meta" style={fade(60)}>
              <span className="ab-pip" aria-hidden="true" />
              Error 404
            </p>
            <h1 id="nf-title" className="lp-display mt-4">
              <WordRise text="We could not find that page" start={140} />
            </h1>
            <p className="lp-lead lp-soft ab-fade mt-5 max-w-[46ch]" style={fade(520)}>
              The link may be old, or the address may have a typing mistake.
              Everything on the site is one click from here.
            </p>
            <div className="lp-btn-row ab-fade mt-8" style={fade(620)}>
              <Link href="/" className="lp-btn">
                <Home size={17} aria-hidden="true" />
                Back to the home page
              </Link>
              <Link href="/contact" className="lp-btn lp-btn-quiet">
                Ask us instead
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="nf-art" aria-hidden="true">
            <svg viewBox="0 0 320 340" focusable="false">
              <path
                className="nf-arch"
                d="M30 330V170A130 130 0 0 1 290 170V330"
                pathLength={1}
              />
              <path
                className="nf-arch nf-arch-2"
                d="M62 330V176A98 98 0 0 1 258 176V330"
                pathLength={1}
              />
              <circle className="nf-dot" cx="160" cy="40" r="6" />
              <text
                className="nf-num"
                x="160"
                y="262"
                textAnchor="middle"
                fontSize="96"
              >
                404
              </text>
            </svg>
          </div>
        </div>
      </section>

      <section className="lp-section" aria-labelledby="nf-places">
        <div className="lp-frame">
          <h2 id="nf-places" className="lp-head">
            Where would you like to go?
          </h2>
          <ul className="nf-links mt-8">
            {PLACES.map((p, i) => {
              const Icon = p.icon;
              return (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className="nf-link"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <span className="nf-link-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="nf-link-text">
                      <span className="nf-link-title">{p.title}</span>
                      <span className="nf-link-sub">{p.sub.replace("{Count}", Count)}</span>
                    </span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
