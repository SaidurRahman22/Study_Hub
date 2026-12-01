import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, Check, Mail, MessageCircle, X } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { phoneDisplay, phoneHref, whatsappHref } from "@/lib/phone";
import { recordEnquiry } from "@/lib/api";
import { useCountries } from "@/lib/countries";

/* ====================================================================== *
 *  BOOK A CONSULTATION                                                   *
 *                                                                        *
 *  An overlay form, in place of the Google Form the buttons used to      *
 *  hand off to.                                                          *
 *                                                                        *
 *  WHERE THE ANSWERS GO. Both buttons first record the enquiry with the *
 *  API (`recordEnquiry`, POST /api/enquiries), so it reaches the office's *
 *  enquiry list, then compose it and hand it to WhatsApp (the number the  *
 *  office already publishes) or to email.                                *
 *                                                                        *
 *  The words a client may want to change (the intro, the help options,   *
 *  the privacy note, the reply time) come from the CMS:                  *
 *  content.consultation and content.contact.responseTime.               *
 * ====================================================================== */

type Ctx = { open: (source?: string) => void; close: () => void };
const ConsultationContext = createContext<Ctx | null>(null);

/** Opens the booking overlay. Any button anywhere can call this. */
export function useConsultation(): Ctx {
  const ctx = useContext(ConsultationContext);
  if (!ctx)
    throw new Error(
      "useConsultation must be used inside <ConsultationProvider>"
    );
  return ctx;
}

/** Which help option a page's "ask about" button means. The options are
 *  editable in the admin, so a guess is used only while that option still
 *  exists word for word; otherwise the menu starts on "Not sure yet". */
function helpFor(source: string, options: string[]): string {
  const s = source.toLowerCase();
  let guess = "";
  if (/ielts|english|speakeasy/.test(s)) guess = "IELTS preparation";
  else if (/japanese|jlpt/.test(s)) guess = "Japanese language";
  else if (/scholarship/.test(s)) guess = "Scholarship";
  else if (/bank|financ/.test(s)) guess = "Bank support and financial documents";
  else if (/visa|sop|moi|document|ssw|titp|job|work/.test(s)) guess = "Student visa and documents";
  else if (/admission|university|application/.test(s)) guess = "University admission";
  return options.includes(guess) ? guess : "";
}

/** The service named in a source like "Services: Basic to IELTS". */
const topicOf = (source: string) =>
  /^services:\s*(.+)$/i.exec(source)?.[1]?.trim() ?? "";

type Fields = {
  name: string;
  phone: string;
  email: string;
  destination: string;
  help: string;
  message: string;
};

const EMPTY: Fields = {
  name: "",
  phone: "",
  email: "",
  destination: "",
  help: "",
  message: "",
};

/** How the one-line error summary names each field. */
const FIELD_NAMES: Record<keyof Fields, string> = {
  name: "your name",
  phone: "your phone number",
  email: "a valid email",
  destination: "a destination",
  help: "what you need help with",
  message: "your message",
};

export function ConsultationProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const sourceRef = useRef<string>("");
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((source = "") => {
    sourceRef.current = source;
    openerRef.current = document.activeElement as HTMLElement | null;
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // hand focus back to whatever opened it
    openerRef.current?.focus?.();
  }, []);

  const value = useMemo(() => ({ open, close }), [open, close]);

  return (
    <ConsultationContext.Provider value={value}>
      {children}
      {isOpen && <Dialog onClose={close} source={sourceRef.current} />}
    </ConsultationContext.Provider>
  );
}

function Dialog({ onClose, source }: { onClose: () => void; source: string }) {
  const { content } = useCms();
  const g = content.global;
  const copy = content.consultation;
  const helpOptions = copy.helpOptions;
  /* The destination menu lists the countries the site has a guide for. */
  const countries = useCountries();

  /* "Ask about Basic to IELTS" should arrive as an IELTS question: the topic
     the visitor pressed picks the matching option instead of "Not sure yet". */
  const [f, setF] = useState<Fields>(() => ({
    ...EMPTY,
    help: helpFor(source, helpOptions),
  }));
  const [touched, setTouched] = useState<
    Partial<Record<keyof Fields, boolean>>
  >({});
  /* "edited" is separate from "touched" on purpose. Blurring a field the
   * visitor never typed in used to raise its error, which grew the form and
   * shifted the submit button out from under the pointer mid-click. */
  const [edited, setEdited] = useState<Partial<Record<keyof Fields, boolean>>>(
    {}
  );
  const [submitted, setSubmitted] = useState(false);
  const [sentVia, setSentVia] = useState<"whatsapp" | "email" | null>(null);
  /* true once the API has actually recorded the request */
  const [recorded, setRecorded] = useState<boolean | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  const errors = useMemo(() => {
    const e: Partial<Record<keyof Fields, string>> = {};
    if (!f.name.trim()) e.name = "Enter your name.";
    const digits = f.phone.replace(/\D/g, "");
    if (!digits) e.phone = "Enter a phone number for the call back.";
    else if (digits.length < 10)
      e.phone = "That number looks too short. Include the full number.";
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
      e.email = "That email address does not look right.";
    return e;
  }, [f]);

  const errorList = (Object.keys(errors) as (keyof Fields)[]).filter(
    k => submitted || (touched[k] && edited[k])
  );
  const isValid = Object.keys(errors).length === 0;

  /* Escape closes, the page behind does not scroll, and focus starts on the
   * first field rather than on the close button. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      // keep Tab inside the dialog
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey, true);
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 40);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey, true);
      window.clearTimeout(t);
    };
  }, [onClose]);

  /* Once a failed submit has rendered the summary, send focus to it, so a
   * keyboard or screen-reader user lands on the problem rather than hunting
   * for it. Driven by the render, not by a timer racing it. */
  useEffect(() => {
    if (submitted && !isValid) summaryRef.current?.focus();
  }, [submitted, isValid]);

  const set =
    (k: keyof Fields) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      setF(prev => ({ ...prev, [k]: e.target.value }));
      setEdited(prev => (prev[k] ? prev : { ...prev, [k]: true }));
    };
  const blur = (k: keyof Fields) => () =>
    setTouched(prev => ({ ...prev, [k]: true }));

  /** The enquiry as plain text, in the order a counsellor reads it. */
  const compose = () => {
    const lines = [
      "Consultation request: Study Hub BD",
      "",
      `Name: ${f.name.trim()}`,
      `Phone: ${f.phone.trim()}`,
      f.email.trim() ? `Email: ${f.email.trim()}` : null,
      f.destination
        ? `Destination: ${f.destination}`
        : "Destination: not decided yet",
      f.help ? `Needs help with: ${f.help}` : null,
      f.message.trim() ? `\nMessage:\n${f.message.trim()}` : null,
      source ? `\n(from: ${source})` : null,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const submit = (via: "whatsapp" | "email") => (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) return; // the effect below moves focus to the summary
    /* Save the lead BEFORE handing the visitor off. Until now this dialog ,
     * the site's primary call to action, reached from the header and footer
     * of every page, wrote nothing to the database: it composed a message
     * and opened WhatsApp or a mail client, so an enquiry only existed if
     * the visitor actually completed the send on the other side, and the
     * office's own enquiry list never saw it.
     *
     * Fired without awaiting, so the window.open below still runs inside
     * this click's call stack and is not treated as a popup. */
    setRecorded(null);
    void recordEnquiry({
      name: f.name.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      destination: f.destination,
      need: f.help,
      message: f.message.trim(),
      source: source ? `consultation: ${source}` : "consultation",
    }).then(setRecorded);

    const body = compose();
    if (via === "whatsapp") {
      // whatsappHref copes with 01..., 8801... and +880 ... alike
      window.open(
        whatsappHref(g.whatsapp, body),
        "_blank",
        "noopener"
      );
    } else {
      const subject = `Consultation request: ${f.name.trim()}`;
      window.location.href = `mailto:${g.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    setSentVia(via);
  };

  const fieldErr = (k: keyof Fields) =>
    errorList.includes(k) ? errors[k] : undefined;

  return (
    <div
      className="cd-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="cd-panel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        aria-describedby={`${uid}-intro`}
      >
        <button
          type="button"
          className="cd-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} aria-hidden="true" />
        </button>

        {sentVia ? (
          <div className="cd-done" role="status">
            <span className="cd-done-mark" aria-hidden="true">
              <Check size={22} />
            </span>
            <h2 id={`${uid}-title`} className="cd-title">
              Your request is ready to send
            </h2>
            <p className="lp-body lp-soft mt-3">
              {sentVia === "whatsapp"
                ? "WhatsApp has opened in a new tab with your details filled in. Press send there and we will have it."
                : "Your email program has opened with the request filled in. Press send there and we will have it."}
            </p>
            <p className="lp-small lp-soft mt-4">
              {recorded
                ? "Your request has also reached our office, so we will see it either way. "
                : ""}
              If nothing opened, call{" "}
              <a
                href={phoneHref(g.phone1)}
                className="lp-link"
              >
                {phoneDisplay(g.phone1)}
              </a>
              .
            </p>
            <div className="mt-7 lp-btn-row">
              <button type="button" className="lp-btn" onClick={onClose}>
                Done
              </button>
              <button
                type="button"
                className="lp-btn lp-btn-quiet"
                onClick={() => {
                  setSentVia(null);
                  setSubmitted(false);
                }}
              >
                Edit the request
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 id={`${uid}-title`} className="cd-title">
              Book a consultation
            </h2>
            {topicOf(source) && (
              <p className="cd-topic mt-2">
                About: <strong>{topicOf(source)}</strong>
              </p>
            )}
            <p id={`${uid}-intro`} className="lp-body lp-soft mt-2">
              {copy.intro} A counsellor replies {content.contact.responseTime}.
            </p>

            {/* One line, not a second copy of every message: each field
                already says what is wrong under itself. The line is still
                the focus target after a failed send, and its links jump to
                the fields. */}
            {submitted && errorList.length > 0 && (
              <div
                className="cd-summary"
                role="alert"
                tabIndex={-1}
                ref={summaryRef}
              >
                <AlertCircle size={16} aria-hidden="true" />
                <span>
                  Please fill in{" "}
                  {errorList.map((k, i) => (
                    <span key={k}>
                      {i > 0 ? (i === errorList.length - 1 ? " and " : ", ") : ""}
                      <a
                        href={`#${uid}-${k}`}
                        className="cd-summary-link"
                        onClick={e => {
                          e.preventDefault();
                          document.getElementById(`${uid}-${k}`)?.focus();
                        }}
                      >
                        {FIELD_NAMES[k]}
                      </a>
                    </span>
                  ))}
                  .
                </span>
              </div>
            )}

            <form className="cd-form" noValidate onSubmit={submit("whatsapp")}>
              <Field
                id={`${uid}-name`}
                label="Your name"
                error={fieldErr("name")}
                required
              >
                <input
                  ref={firstFieldRef}
                  id={`${uid}-name`}
                  name="name"
                  type="text"
                  autoComplete="name"
                  className="cd-input"
                  value={f.name}
                  onChange={set("name")}
                  onBlur={blur("name")}
                  aria-invalid={!!fieldErr("name")}
                  aria-describedby={
                    fieldErr("name") ? `${uid}-name-err` : undefined
                  }
                />
              </Field>

              <div className="cd-row">
                <Field
                  id={`${uid}-phone`}
                  label="Phone or WhatsApp"
                  error={fieldErr("phone")}
                  required
                >
                  <input
                    id={`${uid}-phone`}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="01XXX-XXXXXX"
                    className="cd-input"
                    value={f.phone}
                    onChange={set("phone")}
                    onBlur={blur("phone")}
                    aria-invalid={!!fieldErr("phone")}
                    aria-describedby={
                      fieldErr("phone") ? `${uid}-phone-err` : undefined
                    }
                  />
                </Field>

                <Field
                  id={`${uid}-email`}
                  label="Email"
                  hint="optional"
                  error={fieldErr("email")}
                >
                  <input
                    id={`${uid}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="cd-input"
                    value={f.email}
                    onChange={set("email")}
                    onBlur={blur("email")}
                    aria-invalid={!!fieldErr("email")}
                    aria-describedby={
                      fieldErr("email") ? `${uid}-email-err` : undefined
                    }
                  />
                </Field>
              </div>

              <div className="cd-row">
                <Field
                  id={`${uid}-destination`}
                  label="Where do you want to study?"
                >
                  <select
                    id={`${uid}-destination`}
                    name="destination"
                    className="cd-input"
                    value={f.destination}
                    onChange={set("destination")}
                  >
                    <option value="">Not decided yet</option>
                    {/* A-Z, as sixteen in the admin's order is hard to scan */}
                    {[...countries].sort((a, b) => a.name.localeCompare(b.name)).map(c => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field id={`${uid}-help`} label="What do you need help with?">
                  <select
                    id={`${uid}-help`}
                    name="help"
                    className="cd-input"
                    value={f.help}
                    onChange={set("help")}
                  >
                    <option value="">Not sure yet</option>
                    {helpOptions.map(h => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field
                id={`${uid}-message`}
                label="Anything else we should know?"
                hint="optional"
              >
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  rows={3}
                  className="cd-input"
                  placeholder="Your results, the course you have in mind, when you want to go…"
                  value={f.message}
                  onChange={set("message")}
                />
              </Field>

              <div className="cd-actions">
                <button type="submit" className="lp-btn">
                  <MessageCircle size={17} aria-hidden="true" />
                  Send on WhatsApp
                </button>
                <button
                  type="button"
                  className="lp-btn lp-btn-quiet"
                  onClick={submit("email")}
                >
                  <Mail size={17} aria-hidden="true" />
                  Send by email
                </button>
              </div>

              <p className="lp-small lp-soft cd-note">
                {copy.privacyNote} Prefer to talk? Call{" "}
                <a
                  href={phoneHref(g.phone1)}
                  className="lp-link"
                >
                  {phoneDisplay(g.phone1)}
                </a>
                .
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

/** A labelled field with its error tied to the input by id. */
function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <p className="cd-field">
      <label htmlFor={id} className="cd-label">
        {label}
        {required ? (
          <span aria-hidden="true" className="cd-req">
            *
          </span>
        ) : null}
        {hint ? <span className="cd-hint">{hint}</span> : null}
      </label>
      {children}
      {error && (
        <span id={`${id}-err`} className="cd-err" role="alert">
          {error}
        </span>
      )}
    </p>
  );
}
