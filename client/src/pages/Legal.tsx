import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { Link } from "wouter";
import { ArrowUp, ChevronDown, ChevronRight, Clock, FileText, Printer } from "lucide-react";
import { useCms } from "@/contexts/CmsContext";
import { ScrollProgress } from "@/components/Reveal";
import WordRise from "@/components/WordRise";
import NotFound from "@/pages/NotFound";
import {
  clearConsent,
  getConsent,
  needsConsent,
  NON_ESSENTIAL,
  setConsent,
} from "@/lib/consent";
import "@/styles/legal.css";

/* ====================================================================== *
 *  LEGAL DOCUMENTS                                                       *
 *                                                                        *
 *  One renderer for all six: privacy, terms, refunds, complaints,        *
 *  cookies and the data processing statement. They share a shape in the  *
 *  CMS, so they share a page.                                            *
 *                                                                        *
 *  Renovated 2026-11-27: the shell only. THE TEXT IS NOT TOUCHED HERE.   *
 *  It comes from `content.legal` exactly as written, and anything still  *
 *  in [SQUARE CAPITALS] is a fact the client has to supply, marked so an *
 *  unfilled one cannot quietly go live.                                  *
 *                                                                        *
 *  The shell: a calm navy opening with the date it was last updated and *
 *  how long it takes to read; one readable column; a contents list that  *
 *  follows you down the page on a desktop, highlights the section you    *
 *  are reading and shows how far through you are; a collapsible contents *
 *  list on a phone; smooth scrolling to a section that respects reduced  *
 *  motion and moves focus to the heading; and a print stylesheet that    *
 *  prints the document and nothing else.                                 *
 * ====================================================================== */

export type LegalSection = {
  id: string;
  heading: string;
  body: string[];
  list?: string[];
  table?: { columns: string[]; rows: string[][] };
};

export type LegalDocument = {
  title: string;
  summary: string;
  sections: LegalSection[];
};

/** The six documents, by CMS key, with the route each one lives at. */
const DOCS: { slug: string; href: string }[] = [
  { slug: "privacy", href: "/privacy" },
  { slug: "terms", href: "/terms" },
  { slug: "refunds", href: "/refunds" },
  { slug: "complaints", href: "/complaints" },
  { slug: "cookies", href: "/cookies" },
  { slug: "dataProcessing", href: "/data-processing" },
];

/** Room left above a heading we scroll to: the sticky header, plus the
 *  phone's sticky contents bar when it is showing, plus a little air. */
function headerOffset(): number {
  const header = document.querySelector("header");
  const bar = document.querySelector<HTMLElement>(".lg-toc-mobile");
  const barH = bar && getComputedStyle(bar).display !== "none" ? bar.offsetHeight + 12 : 0;
  return (header?.offsetHeight ?? 80) + barH + 20;
}

/** The business facts the documents refer to, each typed ONCE in the admin
 *  (Legal > Business details) and filled into every document that names
 *  it. The text keeps the bracketed marker; the page swaps in the value. */
type LegalFacts = {
  tradeLicence?: string;
  binNumber?: string;
  companyRegistration?: string;
  firstPublished?: string;
  consultancyFee?: string;
  noticePeriod?: string;
  dataContact?: { name?: string; role?: string; email?: string; phone?: string };
};

function factsFor(legal: LegalFacts | undefined): Record<string, string> {
  const pairs: [string, string | undefined][] = [
    ["[TRADE LICENCE NUMBER]", legal?.tradeLicence],
    ["[BIN/TIN NUMBER]", legal?.binNumber],
    ["[COMPANY REGISTRATION NUMBER]", legal?.companyRegistration],
    ["[DATE OF FIRST PUBLICATION]", legal?.firstPublished],
    ["[CONSULTANCY FEE AMOUNT]", legal?.consultancyFee],
    ["[NOTICE PERIOD]", legal?.noticePeriod],
    ["[DATA CONTACT JOB TITLE]", legal?.dataContact?.role],
    ["[DATA CONTACT NAME]", legal?.dataContact?.name],
    ["[DATA CONTACT EMAIL]", legal?.dataContact?.email],
    ["[DATA CONTACT PHONE]", legal?.dataContact?.phone],
  ];
  const out: Record<string, string> = {};
  for (const [marker, value] of pairs) {
    const v = value?.trim();
    // a field still holding its own marker is not a value yet
    if (v && !/^\[[^\]]+\]$/.test(v)) out[marker] = v;
  }
  return out;
}

/** Anything still in [SQUARE CAPITALS] is a fact the client has to supply.
 *  A marker whose fact has been filled in shows the fact; one that has not
 *  stays marked, so an unfilled one cannot quietly go live. */
function withPlaceholders(text: string, facts: Record<string, string> = {}) {
  const parts = text.split(/(\[[A-Z0-9 ‑/|.-]+\])/g);
  return parts.map((part, i) =>
    facts[part] ? (
      <Fragment key={i}>{facts[part]}</Fragment>
    ) : /^\[[A-Z0-9 ‑/|.-]+\]$/.test(part) ? (
      <mark
        key={i}
        className="lp-todo"
        title="To be supplied before publication"
      >
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Words in a document, for an honest reading time at ~200 words a minute. */
function wordCount(doc: LegalDocument): number {
  const text = [
    doc.summary,
    ...doc.sections.flatMap((s) => [
      s.heading,
      ...(s.body ?? []),
      ...(s.list ?? []),
      ...(s.table?.rows ?? []).flat(),
    ]),
  ].join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

/** Scroll to a section, through Lenis when it is running, honouring reduced
 *  motion, and hand keyboard focus to the heading so Tab carries on from
 *  there rather than from the contents list. */
function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = (
    window as unknown as {
      lenis?: { scrollTo: (t: HTMLElement, o: { offset: number }) => void };
    }
  ).lenis;
  if (lenis && !reduced) {
    lenis.scrollTo(el, { offset: -headerOffset() });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
  history.replaceState(null, "", `#${id}`);
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export default function Legal({ slug }: { slug: string }) {
  const { content } = useCms();
  const [active, setActive] = useState<string>("");
  const [progress, setProgress] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const article = useRef<HTMLElement>(null);

  const legal = (content as Record<string, unknown>).legal as
    | ({
        lastUpdated?: string;
        documents?: Record<string, LegalDocument>;
      } & LegalFacts)
    | undefined;
  const doc = legal?.documents?.[slug];
  const facts = useMemo(() => factsFor(legal), [legal]);
  const minutes = useMemo(
    () => (doc ? Math.max(1, Math.round(wordCount(doc) / 200)) : 0),
    [doc],
  );

  /* Scroll-spy and reading progress, from one coalesced scroll listener.
   * The section being read is the last one whose heading has passed a line
   * a third of the way down the screen; at the very bottom of the page it
   * is the last section, even if that one is too short to reach the line. */
  useEffect(() => {
    if (!doc) return;
    const ids = doc.sections.map((s) => s.id);
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.33;
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - line <= 0) current = id;
      }
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atEnd && ids.length) current = ids[ids.length - 1];
      setActive((prev) => (prev === current ? prev : current));

      const a = article.current;
      if (a) {
        const r = a.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.5;
        const p = total > 0 ? (line - r.top) / total : 1;
        setProgress(Math.min(1, Math.max(0, p)));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [doc]);

  /* Arriving on /privacy#retention: land on the section, under the header. */
  useEffect(() => {
    if (!doc) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || !doc.sections.some((s) => s.id === id)) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo({ top, behavior: "auto" });
    }, 120);
    return () => window.clearTimeout(t);
  }, [doc]);

  /* The contents links scroll themselves. stopPropagation keeps the site's
   * own Lenis anchor handler (on document) from scrolling a second time to
   * a different offset. */
  const onTocClick = useCallback((e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setTocOpen(false);
    goTo(id);
  }, []);

  if (!doc) return <NotFound />;

  const activeIndex = Math.max(
    0,
    doc.sections.findIndex((s) => s.id === active),
  );
  const others = DOCS.filter((d) => d.slug !== slug)
    .map((d) => ({ ...d, title: legal?.documents?.[d.slug]?.title }))
    .filter((d): d is { slug: string; href: string; title: string } => !!d.title);

  const contents = (
    <ol className="lg-toc-list">
      {doc.sections.map((s, i) => (
        <li key={s.id}>
          <a
            href={`#${s.id}`}
            className="lg-toc-link"
            aria-current={active === s.id ? "true" : undefined}
            onClick={(e) => onTocClick(e, s.id)}
          >
            <span className="lg-toc-n">{i + 1}</span>
            <span>{s.heading}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="lp lg-page">
      <ScrollProgress />

      {/* ============ HERO ============ */}
      <section className="lp-field-ink lg-hero" aria-labelledby="legal-title">
        <span className="ab-weave" aria-hidden="true" />
        <div className="lp-frame lg-hero-inner">
          <nav aria-label="Breadcrumb" className="lg-crumbs ab-fade">
            <ol>
              <li>
                <Link href="/" className="lp-link">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} />
              </li>
              <li>Legal</li>
              <li aria-hidden="true">
                <ChevronRight size={14} />
              </li>
              <li aria-current="page">{doc.title}</li>
            </ol>
          </nav>
          <p className="ab-eyebrow lp-meta mt-8" style={{ animationDelay: "80ms" }}>
            <span className="ab-pip" aria-hidden="true" />
            Legal document
          </p>
          <h1 id="legal-title" className="lp-display lg-title mt-4">
            <WordRise text={doc.title} start={160} />
          </h1>
          <p
            className="lp-lead lp-soft ab-fade mt-5 lg-summary"
            style={{ animationDelay: "420ms" }}
          >
            {withPlaceholders(doc.summary, facts)}
          </p>
          <div className="lg-meta ab-fade" style={{ animationDelay: "520ms" }}>
            {legal?.lastUpdated && (
              <p className="lg-chip">
                <FileText size={15} aria-hidden="true" />
                Last updated{" "}
                <time>{legal.lastUpdated}</time>
              </p>
            )}
            <p className="lg-chip">
              <Clock size={15} aria-hidden="true" />
              About {minutes} {minutes === 1 ? "minute" : "minutes"} to read
            </p>
            <button
              type="button"
              className="lg-chip lg-chip-btn"
              onClick={() => window.print()}
            >
              <Printer size={15} aria-hidden="true" />
              Print or save as PDF
            </button>
          </div>
        </div>
      </section>

      {/* ============ THE DOCUMENT ============ */}
      <section className="lp-section lg-body" aria-label={doc.title}>
        <div className="lp-frame lp-grid items-start">
          {/* ---- phone: a collapsible contents list ---- */}
          <div className="col-span-12 lg-toc-mobile">
            <div className="lg-toc-m" data-open={tocOpen ? "true" : undefined}>
              <button
                type="button"
                className="lg-toc-m-btn"
                aria-expanded={tocOpen}
                aria-controls="lg-toc-m-list"
                onClick={() => setTocOpen((o) => !o)}
              >
                <span className="lg-toc-m-k">Contents</span>
                <span className="lg-toc-m-now">
                  {activeIndex + 1}. {doc.sections[activeIndex]?.heading}
                </span>
                <ChevronDown size={18} aria-hidden="true" className="lg-toc-m-chev" />
              </button>
              <span
                className="lg-toc-m-bar"
                aria-hidden="true"
                style={{ transform: `scaleX(${progress})` }}
              />
              <nav
                id="lg-toc-m-list"
                aria-label="Contents"
                className="lg-toc-m-list"
                hidden={!tocOpen}
              >
                {contents}
              </nav>
            </div>
          </div>

          {/* ---- desktop: contents that follow you down ---- */}
          <aside className="col-span-12 lg:col-span-3 lg-toc">
            <nav aria-label="On this page">
              <p className="lg-toc-k">On this page</p>
              <div className="lg-toc-track">
                <span
                  className="lg-toc-rail"
                  aria-hidden="true"
                  style={{ transform: `scaleY(${progress})` }}
                />
                {contents}
              </div>
            </nav>
            {others.length > 0 && (
              <nav aria-label="Other legal documents" className="lg-others">
                <p className="lg-toc-k">Other documents</p>
                <ul>
                  {others.map((d) => (
                    <li key={d.slug}>
                      <Link href={d.href} className="lg-other-link">
                        {d.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>

          <article ref={article} className="lp-doc lg-doc col-span-12 lg:col-span-9">
            {doc.sections.map((s, i) => (
              <section key={s.id} className="lp-doc-section lg-section">
                <h2 id={s.id} className="lp-doc-h lg-h">
                  <span className="lp-doc-n lg-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  {s.heading}
                </h2>

                {(s.body ?? []).filter(Boolean).map((p, j) => (
                  <p key={j} className="lp-doc-p">
                    {withPlaceholders(p, facts)}
                  </p>
                ))}

                {/* the admin can leave a list or table empty: draw nothing then */}
                {s.list && s.list.length > 0 && (
                  <ul className="lp-doc-list">
                    {s.list.map((item, j) => (
                      <li key={j}>
                        <span className="lp-bullet" aria-hidden="true" />
                        <span>{withPlaceholders(item, facts)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {s.table && (s.table.columns ?? []).length > 0 && (
                  <div className="lp-table-wrap" tabIndex={0} role="region" aria-label={`${s.heading} table`}>
                    <table className="lp-table">
                      <thead>
                        <tr>
                          {s.table.columns.map((c, ci) => (
                            <th key={ci} scope="col">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(s.table.rows ?? []).map((row, r) => (
                          <tr key={r}>
                            {row.map((cell, c) => (
                              <td key={c}>{withPlaceholders(cell, facts)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {/* A policy that tells you how to change your mind, without a
                control that does it, is only half a policy. */}
            {slug === "cookies" && <ConsentControls />}

            <footer className="lg-doc-foot">
              <p className="lp-small lp-soft">
                Questions about this document? Write to us through the{" "}
                <Link href="/contact" className="lp-link">
                  contact page
                </Link>
                .
              </p>
              <a
                href="#legal-title"
                className="lg-top"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
                  const lenis = (window as unknown as { lenis?: { scrollTo: (y: number) => void } }).lenis;
                  if (lenis && !reduced) lenis.scrollTo(0);
                  else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
                }}
              >
                <ArrowUp size={16} aria-hidden="true" />
                Back to top
              </a>
            </footer>

            {others.length > 0 && (
              <nav aria-label="Other legal documents" className="lg-others-m">
                <p className="lg-toc-k">Other documents</p>
                <ul>
                  {others.map((d) => (
                    <li key={d.slug}>
                      <Link href={d.href} className="lg-other-card">
                        {d.title}
                        <ChevronRight size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}

function ConsentControls() {
  const [choice, setChoice] = useState(() =>
    typeof window === "undefined" ? null : getConsent(),
  );
  const asks = needsConsent();

  const refresh = () => setChoice(getConsent());

  return (
    <section className="lp-doc-section lg-section" aria-labelledby="your-choice">
      <h2 id="your-choice" className="lp-doc-h lg-h">
        <span className="lp-doc-n lg-n" aria-hidden="true">
          &#9679;
        </span>
        Your choice
      </h2>

      {!asks ? (
        <p className="lp-doc-p">
          There is nothing to switch off. This site loads no analytics, no
          advertising and no third-party scripts, so there is no choice for you
          to make here yet. If that ever changes, this page will ask you before
          anything loads, and you will be able to change your answer here.
        </p>
      ) : (
        <>
          <p className="lp-doc-p">
            {choice === null
              ? "You have not answered yet, so nothing optional is loading."
              : choice.analytics
                ? "You have said yes to " +
                  NON_ESSENTIAL.map((n) => n.name).join(", ") +
                  "."
                : "You have said no, and nothing optional is loading."}
          </p>
          <div className="mt-2 lp-btn-row">
            <button
              type="button"
              className="lp-btn lp-btn-quiet"
              onClick={() => {
                setConsent({ analytics: false, marketing: false });
                refresh();
              }}
            >
              Turn it off
            </button>
            <button
              type="button"
              className="lp-btn lp-btn-quiet"
              onClick={() => {
                setConsent({ analytics: true, marketing: true });
                refresh();
              }}
            >
              Turn it on
            </button>
            <button
              type="button"
              className="lp-btn lp-btn-quiet"
              onClick={() => {
                clearConsent();
                refresh();
              }}
            >
              Ask me again
            </button>
          </div>
        </>
      )}
    </section>
  );
}
