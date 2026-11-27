import { Link } from "wouter";
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useInView } from "@/components/about/useInView";
import { phoneDisplay, phoneHref, whatsappHref } from "@/lib/phone";
import { safeHref } from "@/lib/safe-url";
import "@/styles/about-sections.css";
import "@/styles/home.css";

/* ====================================================================== *
 *  HOME: the next step                                                   *
 *                                                                        *
 *  A gold band that asks for the one thing the page exists to get, then  *
 *  every way to reach the office laid out as four plain cells. The       *
 *  address is here because this is where location genuinely matters:    *
 *  it is where you walk in.                                              *
 * ====================================================================== */

export default function HomeClose({
  title,
  subtitle,
  button,
  visitTitle,
  visitLead,
  onBook,
  phone1,
  phone2,
  whatsapp,
  email,
  address,
  hours,
  directionsUrl,
}: {
  title: string;
  subtitle: string;
  button: string;
  visitTitle: string;
  visitLead: string;
  onBook: () => void;
  phone1: string;
  phone2: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  directionsUrl: string;
}) {
  const band = useInView<HTMLDivElement>(0.3);
  const cells = useInView<HTMLUListElement>(0.2);

  return (
    <>
      <section className="lp-field-gold hm-cta" aria-labelledby="cta-title">
        <span className="hm-cta-arc" aria-hidden="true" />
        <div
          ref={band.ref}
          {...band.stateProps}
          className="lp-frame hm-cta-inner ab-stagger"
        >
          <div>
            <h2 id="cta-title" className="lp-head">
              {title}
            </h2>
            <p className="lp-body mt-3 max-w-[54ch]">{subtitle}</p>
          </div>
          <div className="lp-btn-row">
            <button type="button" className="lp-btn lp-btn-ink" onClick={onBook}>
              {button}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <a
              href={whatsappHref(
                whatsapp,
                "Hello! I would like to book a study abroad consultation.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-btn lp-btn-quiet"
            >
              <MessageCircle size={17} aria-hidden="true" />
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <section className="lp-section hm-visit" aria-labelledby="visit-title">
        <div className="lp-frame">
          <div className="hm-head hm-head-split">
            <div>
              <p className="lp-meta">Contact</p>
              <h2 id="visit-title" className="lp-head mt-2">
                {visitTitle}
              </h2>
            </div>
            <p className="lp-lead lp-soft">{visitLead}</p>
          </div>

          <ul ref={cells.ref} {...cells.stateProps} className="hm-cells">
            <li className="hm-cell" style={{ "--i": 0 } as React.CSSProperties}>
              <span className="hm-cell-icon" aria-hidden="true">
                <MapPin size={20} />
              </span>
              <h3 className="hm-cell-k">Office</h3>
              <a
                href={safeHref(directionsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-link hm-cell-v"
              >
                {address}
              </a>
            </li>
            <li className="hm-cell" style={{ "--i": 1 } as React.CSSProperties}>
              <span className="hm-cell-icon" aria-hidden="true">
                <Phone size={20} />
              </span>
              <h3 className="hm-cell-k">Phone</h3>
              <span className="hm-cell-v hm-cell-stack">
                <a href={phoneHref(phone1)} className="lp-link">
                  {phoneDisplay(phone1)}
                </a>
                <a href={phoneHref(phone2)} className="lp-link">
                  {phoneDisplay(phone2)}
                </a>
              </span>
            </li>
            <li className="hm-cell" style={{ "--i": 2 } as React.CSSProperties}>
              <span className="hm-cell-icon" aria-hidden="true">
                <Mail size={20} />
              </span>
              <h3 className="hm-cell-k">Email</h3>
              <a href={`mailto:${email}`} className="lp-link hm-cell-v hm-cell-break">
                {email}
              </a>
            </li>
            <li className="hm-cell" style={{ "--i": 3 } as React.CSSProperties}>
              <span className="hm-cell-icon" aria-hidden="true">
                <Clock size={20} />
              </span>
              <h3 className="hm-cell-k">Opening hours</h3>
              <span className="hm-cell-v">{hours}</span>
            </li>
          </ul>

          <Link href="/contact" className="lp-link lp-body hm-more mt-8">
            All the ways to reach us
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
