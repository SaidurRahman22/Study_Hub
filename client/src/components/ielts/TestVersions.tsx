import { Link } from "wouter";
import { ArrowRight, GraduationCap, Plane } from "lucide-react";
import Picture from "@/components/Picture";
import { useInView } from "@/components/about/useInView";
import { asset } from "@/lib/asset";
import { countWord, useCountries } from "@/lib/countries";
import "@/styles/about-sections.css";
import "@/styles/ielts.css";

/* ====================================================================== *
 *  IELTS: which version to sit, and where the band is read               *
 *                                                                        *
 *  Two short sections that answer the two questions a student asks      *
 *  after "how good is my English": which test do I book, and what does  *
 *  the score do for me. The second links into the country pages, which  *
 *  is where the detail lives. No per-country band number is printed:    *
 *  the requirement is set by the university and the course, it moves,   *
 *  and a page that guesses it would be read as a promise.               *
 * ====================================================================== */

const VERSIONS = [
  {
    name: "Academic",
    who: "University study and professional registration",
    body: "What you need for a bachelor's or master's place abroad, and for registering in a regulated profession. This is the version almost every student applying to a university needs.",
    Icon: GraduationCap,
  },
  {
    name: "General Training",
    who: "Migration, work and study below degree level",
    body: "For migration to Australia, Canada, New Zealand and the UK, and for work or training below degree level. Sitting this one for a university application means sitting the test again.",
    Icon: Plane,
  },
];

const PLACES = [
  {
    slug: "united-kingdom",
    name: "the UK",
    body: "Universities set their own band, and the visa rules add a separate English minimum.",
  },
  {
    slug: "australia",
    name: "Australia",
    body: "The student visa carries an English requirement of its own, on top of the university's.",
  },
  {
    slug: "canada",
    name: "Canada",
    body: "Most institutions publish an overall minimum and a floor for each of the four papers.",
  },
  {
    slug: "malta",
    name: "Malta",
    body: "An English-speaking EU country, where English is the language of teaching.",
  },
];

export function TestVersions() {
  const view = useInView<HTMLDivElement>(0.2);
  return (
    <section className="lp-section" aria-labelledby="ielts-version">
      <div ref={view.ref} {...view.stateProps} className="lp-frame lp-grid items-center">
        <div className="col-span-12 lg:col-span-5 ab-stagger">
          <p className="lp-meta">Before you book</p>
          <h2 id="ielts-version" className="lp-head mt-3">
            IELTS Academic or General Training?
          </h2>
          <p className="lp-body lp-soft mt-4">
            The two versions share the Listening and Speaking papers and differ
            in Reading and Writing. Booking the wrong one is the most expensive
            mistake you can make before the test starts, because the only fix
            is to sit it again. Ask us which one your plan needs before you
            book.
          </p>
          <figure className="ie-photo mt-8">
            <Picture
              src={asset("/images/slots/answer-sheet.jpg")}
              alt="A hand filling in a multiple-choice answer sheet with a pencil"
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
        <div className="col-span-12 lg:col-span-7 lg:pl-8 mt-10 lg:mt-0">
          <ul className="ie-versions">
            {VERSIONS.map((v, i) => (
              <li key={v.name} className="ie-version" style={{ "--i": i } as React.CSSProperties}>
                <span className="ie-version-icon" aria-hidden="true">
                  <v.Icon size={22} />
                </span>
                <h3 className="ie-version-name">IELTS {v.name}</h3>
                <p className="ie-version-who">{v.who}</p>
                <p className="lp-body lp-soft mt-3">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function BandOpens() {
  const view = useInView<HTMLDivElement>(0.15);
  const countries = useCountries();
  return (
    <section className="lp-section lp-field-step" aria-labelledby="ielts-where">
      <div ref={view.ref} {...view.stateProps} className="lp-frame">
        <div className="ie-sec-head">
          <p className="lp-meta">After the test</p>
          <h2 id="ielts-where" className="lp-head mt-3">
            Where your IELTS band is read
          </h2>
          <p className="lp-body lp-soft mt-4">
            Every university and every visa office sets its own minimum. We
            check your target against the offer in front of you, not against a
            general figure.
          </p>
        </div>

        <ul className="ie-places mt-10">
          {PLACES.map((p, i) => (
            <li key={p.slug} style={{ "--i": i } as React.CSSProperties}>
              <Link href={`/destinations/${p.slug}`} className="ie-place">
                <span className="ie-place-photo">
                  <Picture
                    src={asset(`/images/country/card/${p.slug}.jpg`)}
                    alt=""
                    width={440}
                    height={550}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="ie-place-body">
                  <span className="ie-place-name">Study in {p.name}</span>
                  <span className="ie-place-text">{p.body}</span>
                  <span className="ie-place-more">
                    Read the guide
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-8">
          <Link href="/destinations" className="lp-link inline-flex items-center gap-2 font-semibold">
            Compare all {countWord(countries.length)} study destinations
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}
