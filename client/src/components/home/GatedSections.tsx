import { Reveal } from "@/components/Reveal";
import { asset } from "@/lib/asset";

/* ====================================================================== *
 *  HOME: the sections that wait for real data                            *
 *                                                                        *
 *  Four of the reference site's sections have no Study Hub equivalent    *
 *  yet. Each is driven by an empty array below and renders only once it  *
 *  is filled, so the page never shows an empty shell and never shows an  *
 *  invented number. Moved here unchanged from Home.tsx.                  *
 * ====================================================================== */

/** Visa approval rates by country, e.g. `{ country: "UK", rate: 92 }`. */
const VISA_SUCCESS: { country: string; rate: number }[] = [];
/** Accreditations and agent authorisations actually held. */
const RECOGNITIONS: { name: string; issuer: string; logo?: string }[] = [];
/** Upcoming seminars, spot assessments and university visits. */
const EVENTS: { title: string; place: string; date: string; href?: string }[] =
  [];
/** Universities Study Hub is an authorised representative for. Where a
 *  student ended up is not the same claim as a partnership. */
const PARTNERS: { name: string; country: string; logo?: string }[] = [];

function SectionHead({ id, title }: { id: string; meta?: string; title: string }) {
  return (
    <div className="max-w-[46rem]">
      <Reveal as="h2" id={id} className="lp-head" y={14} delay={50}>
        {title}
      </Reveal>
    </div>
  );
}

export function VisaSuccess() {
  return (
    <>
      {/* ============ VISA SUCCESS: appears once real rates exist =========== */}
      {VISA_SUCCESS.length > 0 && (
        <section
          className="lp-section lp-field-step"
          aria-labelledby="visa-title"
        >
          <div className="lp-frame">
            <SectionHead
              id="visa-title"
              meta="Outcomes"
              title="Visa success rate"
            />
            <ul className="mt-10 max-w-[44rem] space-y-5">
              {VISA_SUCCESS.map((v, i) => (
                <Reveal as="li" key={v.country} delay={i * 60} y={12}>
                  <p className="lp-body flex items-baseline justify-between font-medium">
                    <span>{v.country}</span>
                    <span className="lp-gold">{v.rate}%</span>
                  </p>
                  <span
                    className="mt-2 block h-1.5 rounded-full"
                    style={{ background: "var(--color-ground-3)" }}
                    role="img"
                    aria-label={`${v.country}: ${v.rate} per cent`}
                  >
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${v.rate}%`,
                        background: "var(--color-golden)",
                      }}
                    />
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

    </>
  );
}

export function GatedSections() {
  return (
    <>
      {/* ============ RECOGNITIONS / EVENTS / PARTNERS: data-gated ========== */}
      {RECOGNITIONS.length > 0 && (
        <section
          className="lp-section lp-field-step"
          aria-labelledby="recog-title"
        >
          <div className="lp-frame">
            <SectionHead
              id="recog-title"
              meta="Credentials"
              title="Authorisation and certificates"
            />
            <ul className="mt-10 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {RECOGNITIONS.map((r, i) => (
                <Reveal as="li" key={r.name} delay={i * 50} y={12}>
                  <div className="lp-panel lp-panel-plain">
                    {r.logo && (
                      <img
                        src={asset(r.logo)}
                        alt=""
                        width={160}
                        height={64}
                        loading="lazy"
                        className="h-12 w-auto"
                      />
                    )}
                    <p className="lp-body mt-3 font-medium">{r.name}</p>
                    <p className="lp-small lp-soft">{r.issuer}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {EVENTS.length > 0 && (
        <section className="lp-section" aria-labelledby="events-title">
          <div className="lp-frame">
            <SectionHead
              id="events-title"
              meta="Diary"
              title="Events and university visits"
            />
            <ul className="mt-10 grid gap-3 lg:grid-cols-3">
              {EVENTS.map((e, i) => (
                <Reveal
                  as="li"
                  key={`${e.title}-${e.date}`}
                  delay={i * 70}
                  y={14}
                >
                  <div className="lp-panel h-full">
                    <p className="lp-meta">{e.date}</p>
                    <h3 className="lp-sub mt-2">{e.title}</h3>
                    <p className="lp-small lp-soft mt-2">{e.place}</p>
                    {e.href && (
                      <a
                        href={e.href}
                        className="lp-link lp-small mt-3 inline-block"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Register
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {PARTNERS.length > 0 && (
        <section
          className="lp-section lp-field-step"
          aria-labelledby="partners-title"
        >
          <div className="lp-frame">
            <SectionHead
              id="partners-title"
              meta="Network"
              title="Universities we represent"
            />
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {PARTNERS.map((p, i) => (
                <Reveal as="li" key={p.name} delay={Math.min(i, 8) * 40} y={10}>
                  <div className="lp-panel lp-panel-plain">
                    {p.logo ? (
                      <img
                        src={asset(p.logo)}
                        alt={p.name}
                        width={160}
                        height={64}
                        loading="lazy"
                        className="h-10 w-auto"
                      />
                    ) : (
                      <p className="lp-small font-medium">{p.name}</p>
                    )}
                    <p className="lp-small lp-soft mt-1">{p.country}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

    </>
  );
}
