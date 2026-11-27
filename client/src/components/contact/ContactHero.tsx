import type { ComponentType, ReactNode } from "react";
import { ArrowUpRight, Check, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Picture from "@/components/Picture";
import WordRise from "@/components/WordRise";
import { useInView } from "@/components/about/useInView";
import { asset } from "@/lib/asset";
import { phoneDisplay, phoneHref, whatsappHref } from "@/lib/phone";
import StatusPill from "./StatusPill";
import type { OfficeStatus } from "./useOfficeStatus";
import { describeDays, describeTimes, type OfficeSchedule } from "@/lib/officeHours";
import "@/styles/about-sections.css";
import "@/styles/contact.css";

/* ====================================================================== *
 *  CONTACT: the opening                                                  *
 *                                                                        *
 *  The old hero said "Call the Tangail office" over a photograph of the  *
 *  town gate: one channel, one place. People reach this office four      *
 *  ways, and the hero now offers all four as equal, tappable cards (call,*
 *  WhatsApp, email, walk in), with the answer to the question that      *
 *  decides which of them to use: is anyone there right now?             *
 *                                                                        *
 *  The picture is a consultation, an advisor walking a student through a *
 *  document, set in the site's arch, because that conversation is the   *
 *  thing every one of the four channels leads to.                        *
 * ====================================================================== */

type Props = {
  title: string;
  highlight: string;
  subtitle: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  /** content.contact.schedule, for the "Open ... 10:00 to 18:00" note */
  schedule: OfficeSchedule;
  /** content.contact.responseTime, e.g. "within one working day" */
  responseTime: string;
  status: OfficeStatus | null;
};

type Channel = {
  icon: ComponentType<{ size?: number; "aria-hidden"?: "true" }>;
  label: string;
  value: ReactNode;
  note: string;
  href: string;
  external?: boolean;
};

const fade = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function ContactHero({
  title,
  highlight,
  subtitle,
  phone,
  whatsapp,
  email,
  address,
  hours,
  schedule,
  responseTime,
  status,
}: Props) {
  const reply = `Reply ${responseTime}`;
  const photo = useInView<HTMLDivElement>(0.2);

  const channels: Channel[] = [
    {
      icon: Phone,
      label: "Call the office",
      value: phoneDisplay(phone),
      note: "Speak to a counsellor",
      href: phoneHref(phone),
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: phoneDisplay(whatsapp),
      note: "Message us from your phone",
      href: whatsappHref(
        whatsapp,
        "Hello! I would like to talk to a counsellor about studying abroad.",
      ),
      external: true,
    },
    {
      icon: Mail,
      label: "Email",
      // a break opportunity after the @ only: a long address wraps as
      // "name@" / "domain", never in the middle of "gmail.com"
      value: (() => {
        const at = email.indexOf("@");
        return at < 0 ? email : (
          <>
            {email.slice(0, at + 1)}
            <wbr />
            {email.slice(at + 1)}
          </>
        );
      })(),
      note: reply,
      href: `mailto:${email}`,
    },
    {
      icon: MapPin,
      label: "Visit the office",
      value: address.split(",")[0] ?? address,
      note: "No appointment needed",
      href: "#visit",
    },
  ];

  return (
    <section
      className="lp-field-ink ab-hero ct2-hero"
      aria-labelledby="contact-hero"
    >
      <span className="ab-aurora" aria-hidden="true" />
      <span className="ab-weave" aria-hidden="true" />

      <div className="lp-frame lp-grid ab-hero-grid items-center">
        <div className="col-span-12 lg:col-span-7">
          <p className="ab-eyebrow lp-meta" style={fade(80)}>
            <span className="ab-pip" aria-hidden="true" />
            Contact Study Hub BD
          </p>

          <h1 id="contact-hero" className="lp-display ab-title mt-4">
            <WordRise text={title} start={180} />
            <WordRise
              text={highlight}
              start={180 + title.split(/\s+/).length * 55}
              gold
            />
          </h1>

          <p className="lp-lead lp-soft ab-fade mt-5 max-w-[46ch]" style={fade(560)}>
            {subtitle}
          </p>

          <StatusPill
            status={status}
            hours={hours}
            tone="light"
            className="ab-fade mt-6"
          />

          <ul className="ct2-channels mt-8" aria-label="Ways to reach us">
            {channels.map((c, i) => {
              const Icon = c.icon;
              return (
                <li
                  key={c.label}
                  className="ab-fade"
                  style={fade(700 + i * 90)}
                >
                  <a
                    href={c.href}
                    className="ct2-channel"
                    {...(c.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <span className="ct2-channel-icon" aria-hidden="true">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="ct2-channel-text">
                      <span className="ct2-channel-label">{c.label}</span>
                      <span className="ct2-channel-value">{c.value}</span>
                      <span className="ct2-channel-note">{c.note}</span>
                    </span>
                    <ArrowUpRight
                      className="ct2-channel-go"
                      size={18}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="col-span-12 lg:col-span-5">
          <div
            ref={photo.ref}
            {...photo.stateProps}
            className="ct2-hero-media ab-fade"
            style={fade(420)}
          >
            <div className="ab-arch-frame">
              <Picture
                src={asset("/images/contact/consult.jpg")}
                alt="A counsellor going through a document with a student"
                width={960}
                height={1200}
                decoding="async"
                fetchPriority="high"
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

            {/* Two notes UNDER the photograph, never on it. They first sat
                over the picture as floating cards and covered the faces,
                which is the one part of a photo of a conversation that has
                to stay visible. Both say only what the page already
                promises: the reply time and the opening hours. */}
            <div className="ct2-notes">
            <p className="ct2-float ct2-float-a" aria-hidden="true">
              <span className="ct2-float-icon">
                <Check size={16} aria-hidden="true" />
              </span>
              {reply}
            </p>
            <p className="ct2-float ct2-float-b" aria-hidden="true">
              <span className="ct2-float-k">Open</span>
              {describeDays(schedule)}
              <span className="ct2-float-k">{describeTimes(schedule)}</span>
            </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
