import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, MessageCircle, Phone } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { submitEnquiry } from "@/lib/api";
import { asset } from "@/lib/asset";
import { phoneDisplay, phoneHref, whatsappHref } from "@/lib/phone";
import "@/styles/about-sections.css";
import "@/styles/contact.css";

/* ====================================================================== *
 *  CONTACT: the form                                                     *
 *                                                                        *
 *  Posts to the Laravel API exactly as before (submitEnquiry, source     *
 *  "contact"), with the same five fields and the same subject values the *
 *  admin's enquiry list already sorts by. What changed is how it treats  *
 *  the person filling it in:                                             *
 *                                                                        *
 *   - Validated as you leave a field, not only on Send, so a mistyped    *
 *     email is caught where it was made.                                 *
 *   - On a failed Send, a summary at the top of the form takes focus and *
 *     links to each field that needs attention. The inline messages      *
 *     stay. (Two of the UI/UX guidelines this was checked against: an    *
 *     error summary must be focusable and linked, and it must complement *
 *     the inline errors, never replace them.)                            *
 *   - The subject is a row of real radio buttons, styled as pills: one   *
 *     tap instead of opening a native menu, and still a radio group to   *
 *     a keyboard or screen reader.                                       *
 *   - Sending shows a spinner; success replaces the form with a drawn    *
 *     check mark and moves focus there, so it is announced.              *
 * ====================================================================== */

/** The form's words, from content.contact.form. Each subject's `value` is
 *  what is stored on the enquiry row (the admin's enquiry list sorts by
 *  it); its `label` is what the visitor reads on the pill. A step may say
 *  {responseTime}, which is filled from content.contact.responseTime. */
export type ContactFormCopy = {
  title: string;
  lead: string;
  steps: string[];
  subjects: { value: string; label: string }[];
};

type Field = "name" | "email";

function check(field: Field, value: string): string {
  const v = value.trim();
  if (field === "name") return v ? "" : "Enter your name.";
  if (!v) return "Enter your email.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    ? ""
    : "Check this email address.";
}

export default function ContactForm({
  phone,
  whatsapp,
  copy,
  responseTime,
  onBook,
}: {
  phone: string;
  whatsapp: string;
  copy: ContactFormCopy;
  responseTime: string;
  onBook: () => void;
}) {
  const stepTexts = copy.steps.map((s) => s.replaceAll("{responseTime}", responseTime));
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<Field, string>>>({});
  const [showSummary, setShowSummary] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const head = useInView<HTMLDivElement>(0.3);
  const steps = useInView<HTMLOListElement>(0.4);

  useEffect(() => {
    if (status === "done") {
      doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      doneRef.current?.focus({ preventScroll: true });
    }
  }, [status]);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setForm((f) => ({ ...f, [k]: value }));
      // once a field has been flagged, clear the message as soon as it is right
      if (k === "name" || k === "email") {
        setFieldErrors((prev) =>
          prev[k] && !check(k, value) ? { ...prev, [k]: "" } : prev,
        );
      }
    };

  const blur = (k: Field) => () => {
    // An untouched empty field is not an error yet: tabbing through the form
    // should not paint it red. Empty-and-required is caught on Send.
    if (!form[k].trim() && !fieldErrors[k]) return;
    setFieldErrors((prev) => ({ ...prev, [k]: check(k, form[k]) }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;

    const next: Partial<Record<Field, string>> = {
      name: check("name", form.name),
      email: check("email", form.email),
    };
    setFieldErrors(next);
    if (next.name || next.email) {
      setShowSummary(true);
      // after paint, so the summary exists to be focused
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setShowSummary(false);

    setStatus("sending");
    setError("");
    try {
      await submitEnquiry({ ...form, source: "contact" });
      setStatus("done");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setStatus("error");
    }
  }

  const invalid = (Object.keys(fieldErrors) as Field[]).filter(
    (k) => fieldErrors[k],
  );

  return (
    <section className="lp-section ct2-write" aria-labelledby="contact-write">
      <div className="lp-frame lp-grid items-start">
        <div className="col-span-12 lg:col-span-7">
          <div ref={head.ref} {...head.stateProps} className="ab-stagger">
            <p className="lp-meta">Send a message</p>
            <h2 id="contact-write" className="lp-head mt-2">
              {copy.title}
            </h2>
            <p className="lp-lead lp-soft mt-4 max-w-[48ch]">{copy.lead}</p>
          </div>

          {status === "done" ? (
            <div className="ct2-done" role="status">
              <svg className="ct2-done-mark" viewBox="0 0 52 52" aria-hidden="true">
                <circle cx="26" cy="26" r="24" pathLength={1} />
                <path d="M15 27l7 7 15-16" pathLength={1} />
              </svg>
              <h3 ref={doneRef} tabIndex={-1} className="ct2-done-title">
                Thank you, we have your message
              </h3>
              <p className="lp-body mt-2 opacity-85">
                A counsellor will get back to you {responseTime}. For
                anything urgent, call {phoneDisplay(phone)}.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="lp-btn lp-btn-quiet mt-6"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="ct2-form">
              {/* One short line, not a second copy of the inline errors.
                  It still does the two jobs a summary has to: it takes focus
                  on a failed Send (so it is announced), and every missing
                  field in it is a link that moves focus to that field. */}
              {showSummary && invalid.length > 0 && (
                <div
                  ref={summaryRef}
                  tabIndex={-1}
                  role="alert"
                  className="ct2-summary"
                >
                  <AlertCircle size={18} aria-hidden="true" />
                  <p>
                    Please add{" "}
                    {invalid.map((k, i) => (
                      <span key={k}>
                        {i > 0 && " and "}
                        <a
                          href={`#ct-${k}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(`ct-${k}`)?.focus();
                          }}
                        >
                          {k === "name"
                            ? "your name"
                            : form.email.trim()
                              ? "a valid email"
                              : "your email"}
                        </a>
                      </span>
                    ))}
                    .
                  </p>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="ct2-field">
                  <label className="ct-label" htmlFor="ct-name">
                    Full name
                  </label>
                  <input
                    id="ct-name"
                    className="ct-input"
                    aria-invalid={fieldErrors.name ? true : undefined}
                    aria-describedby={fieldErrors.name ? "ct-name-err" : undefined}
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={set("name")}
                    onBlur={blur("name")}
                  />
                  {fieldErrors.name && (
                    <p id="ct-name-err" className="ct-field-error">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>
                <div className="ct2-field">
                  <label className="ct-label" htmlFor="ct-email">
                    Email
                  </label>
                  <input
                    id="ct-email"
                    className="ct-input"
                    aria-invalid={fieldErrors.email ? true : undefined}
                    aria-describedby={fieldErrors.email ? "ct-email-err" : undefined}
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    value={form.email}
                    onChange={set("email")}
                    onBlur={blur("email")}
                  />
                  {fieldErrors.email && (
                    <p id="ct-email-err" className="ct-field-error">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
                <div className="ct2-field sm:col-span-2">
                  <label className="ct-label" htmlFor="ct-phone">
                    Phone <span className="ct2-optional">(optional)</span>
                  </label>
                  <input
                    id="ct-phone"
                    className="ct-input"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={set("phone")}
                  />
                </div>
              </div>

              <fieldset className="ct2-topics mt-6">
                <legend className="ct-label">
                  What is it about? <span className="ct2-optional">(optional)</span>
                </legend>
                <div className="ct2-pills">
                  {copy.subjects.map(({ value, label }) => (
                    <label key={value} className="ct2-pill">
                      <input
                        type="radio"
                        name="subject"
                        value={value}
                        checked={form.subject === value}
                        onChange={() => setForm((f) => ({ ...f, subject: value }))}
                      />
                      <span>{label || value}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="ct2-field mt-6">
                <label className="ct-label" htmlFor="ct-message">
                  Message <span className="ct2-optional">(optional)</span>
                </label>
                <textarea
                  id="ct-message"
                  className="ct-input"
                  rows={5}
                  value={form.message}
                  onChange={set("message")}
                  placeholder="For example: I finished my HSC in 2025 and want to study business in the UK next September."
                />
              </div>

              {status === "error" && (
                <p role="alert" className="ct-error mt-6 mb-0">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                aria-busy={status === "sending" || undefined}
                className="lp-btn ct2-send mt-6 w-full"
              >
                {status === "sending" ? (
                  <>
                    <span className="ct2-spinner" aria-hidden="true" />
                    Sending
                  </>
                ) : (
                  <>
                    Send message
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="lp-small lp-soft mt-5">
                Would rather book a time?{" "}
                <button type="button" onClick={onBook} className="lp-link">
                  Book a consultation
                </button>
                .
              </p>
            </form>
          )}
        </div>

        <aside className="col-span-12 lg:col-span-5 lg:sticky lg:top-28 mt-10 lg:mt-0">
          <div className="ct2-talk">
            <span className="lp-media ct2-talk-photo">
              <Picture
                src={asset("/images/contact/call.jpg")}
                alt="A counsellor answering a phone call"
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
              />
            </span>
            <div className="ct2-talk-body">
              <h3 className="ct2-talk-title">Prefer to talk it through?</h3>
              <p className="lp-small ct2-talk-text">
                Calling is the quickest way to an answer. During opening hours
                you reach a counsellor, not a queue.
              </p>
              <div className="ct2-talk-actions">
                <a href={phoneHref(phone)} className="lp-btn">
                  <Phone size={17} aria-hidden="true" />
                  {phoneDisplay(phone)}
                </a>
                <a
                  href={whatsappHref(
                    whatsapp,
                    "Hello! I would like to talk to a counsellor about studying abroad.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-btn lp-btn-quiet"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div className="ct2-next">
            <h3 className="ct2-next-title">After you send it</h3>
            <ol ref={steps.ref} {...steps.stateProps} className="ct2-steps">
              {stepTexts.map((s, i) => (
                <li key={i} style={{ "--i": i } as React.CSSProperties}>
                  <span className="ct2-step-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="lp-small">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </section>
  );
}
