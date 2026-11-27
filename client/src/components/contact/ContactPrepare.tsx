import { ArrowRight, FileText, GraduationCap, MessageSquareText, Wallet } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { asset } from "@/lib/asset";
import "@/styles/about-sections.css";
import "@/styles/contact.css";

/* ====================================================================== *
 *  CONTACT: before you come in                                           *
 *                                                                        *
 *  The page used to end its useful content at the map. The question a    *
 *  first-time visitor has next is "what do I bring?", and the answer was *
 *  only in the closing band's small print. Here it is the section: four  *
 *  things, each one the office has already asked for elsewhere on the    *
 *  site (transcripts, any test scores, a budget), so the first meeting   *
 *  can end with real options instead of a list of documents to fetch.    *
 * ====================================================================== */

/** One icon per item, in order; a fifth item starts the set again. The
 *  words come from content.contact.prepare. */
const ICONS = [GraduationCap, FileText, Wallet, MessageSquareText];

export default function ContactPrepare({
  title,
  lead,
  items,
  onBook,
}: {
  title: string;
  lead: string;
  items: { title: string; body: string }[];
  onBook: () => void;
}) {
  const head = useInView<HTMLDivElement>(0.3);
  const list = useInView<HTMLUListElement>(0.25);

  return (
    <section className="lp-section ct2-prep" aria-labelledby="contact-prep">
      <div className="lp-frame lp-grid items-center">
        <div className="col-span-12 lg:col-span-6 lg:order-2">
          <div
            ref={head.ref}
            {...head.stateProps}
            className="ab-stagger"
          >
            <p className="lp-meta">Before you come in</p>
            <h2 id="contact-prep" className="lp-head mt-2">
              {title}
            </h2>
            <p className="lp-lead lp-soft mt-4">{lead}</p>
          </div>

          <ul ref={list.ref} {...list.stateProps} className="ct2-bring mt-8">
            {items.map((b, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <li
                  key={i}
                  className="ct2-bring-item"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span className="ct2-bring-icon" aria-hidden="true">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="ct2-bring-title">{b.title}</span>
                    <span className="ct2-bring-body">{b.body}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <button type="button" className="lp-btn mt-8" onClick={onBook}>
            Prefer a set time? Book a consultation
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="col-span-12 lg:col-span-6 lg:order-1 mt-10 lg:mt-0">
          <div className="ct2-prep-media">
            <span className="lp-media ct2-prep-photo">
              <Picture
                src={asset("/images/contact/students.jpg")}
                alt="Two students with their notes and a book, ready for a meeting"
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
                className="lp-drift"
              />
            </span>
            <p className="ct2-prep-badge" aria-hidden="true">
              <strong>No appointment</strong>
              needed during opening hours
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
