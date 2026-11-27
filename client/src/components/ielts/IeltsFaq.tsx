import { useId, useState } from "react";
import { Plus } from "lucide-react";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS: the questions people bring in                                  *
 *                                                                        *
 *  An accordion whose answers open by height (a 0fr to 1fr grid row),    *
 *  so the motion is the panel growing rather than text popping in. A     *
 *  closed answer is `inert` and hidden from assistive tech; with reduced *
 *  motion it simply opens.                                               *
 * ====================================================================== */

/** ielts.faq in the CMS. The same items feed the FAQ structured data
 *  (components/StructuredData.tsx), so the schema only ever lists
 *  questions that are visibly on the page. */
export type IeltsFaqContent = {
  title: string;
  lead?: string;
  items: { id: string; question: string; answer: string }[];
};

export default function IeltsFaq({ content }: { content: IeltsFaqContent }) {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  const items = (content.items ?? []).filter((f) => f?.question && f?.answer);
  if (!items.length) return null;

  return (
    <section className="lp-section lp-field-step" aria-labelledby="ielts-faq">
      <div className="lp-frame lp-grid items-start">
        <div className="col-span-12 lg:col-span-4">
          <p className="lp-meta">Questions</p>
          <h2 id="ielts-faq" className="lp-head mt-3">
            {content.title}
          </h2>
          {content.lead && <p className="lp-body lp-soft mt-4">{content.lead}</p>}
        </div>
        <div className="col-span-12 lg:col-span-8 lg:pl-6 mt-8 lg:mt-0">
          <div className="ie-faq">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.id || `${i}-${item.question}`} className="ie-faq-item" data-open={isOpen ? "true" : undefined}>
                  <h3 className="ie-faq-q">
                    <button
                      type="button"
                      id={`${uid}-q-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-a-${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                    >
                      <span>{item.question}</span>
                      <span className="ie-faq-icon" aria-hidden="true">
                        <Plus size={18} />
                      </span>
                    </button>
                  </h3>
                  <div
                    className="ie-faq-a"
                    id={`${uid}-a-${i}`}
                    role="region"
                    aria-labelledby={`${uid}-q-${i}`}
                    aria-hidden={!isOpen}
                    {...(!isOpen ? { inert: true } : {})}
                  >
                    <div>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
