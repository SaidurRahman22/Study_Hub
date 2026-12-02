import { COUNTRY_COUNT_WORD, SITE_URL } from "./seo";
import { cleanSchedule, openDayNames, type OfficeSchedule } from "./officeHours";

/* ====================================================================== *
 *  STRUCTURED DATA                                                       *
 *                                                                        *
 *  The site had none at all. For a consultancy with one physical office  *
 *  that is the most expensive SEO gap left: without it a search engine   *
 *  has to infer from prose that this is a business, where it is, when it *
 *  opens and what it teaches, and it will mostly decline to guess. With *
 *  it, the office is eligible for a local knowledge panel, opening hours *
 *  in the result, and the course and FAQ treatments.                     *
 *                                                                        *
 *  Two rules this file keeps:                                            *
 *                                                                        *
 *  1. EVERY CLAIM HERE MUST ALSO BE ON THE PAGE. Structured data that    *
 *     states something the visitor cannot see is cloaking, and it is the *
 *     one SEO mistake that earns a manual penalty rather than a shrug.   *
 *     So the address, phone and hours below are read from the same CMS   *
 *     content the Contact page renders.                                  *
 *  2. No review, rating or student-count markup. Those are the fields    *
 *     that would help most and the ones this office cannot yet support   *
 *     with anything verifiable.                                          *
 * ====================================================================== */

type ContactLike = {
  address?: string;
  phone1?: string;
  phone2?: string;
  email?: string;
  hours?: string;
  schedule?: Partial<OfficeSchedule>;
};

/** A graph, not a pile of separate blocks: one @id per thing, referenced
 *  from the others, so a crawler reads one organisation rather than three
 *  unrelated assertions that happen to share a name. */
export function siteGraph(contact: ContactLike) {
  const org = `${SITE_URL}/#organization`;
  const site = `${SITE_URL}/#website`;

  const schedule = cleanSchedule(contact.schedule);

  const phones = [contact.phone1, contact.phone2]
    .filter(Boolean)
    .map(p => `+880${String(p).replace(/^0/, "").replace(/[^0-9]/g, "")}`);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["EducationalOrganization", "LocalBusiness"],
        "@id": org,
        name: "Study Hub BD",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/images/logo-mark.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}/images/og-cover.jpg`,
        description:
          `A study-abroad consultancy in Tangail, Bangladesh: IELTS preparation, university admissions, student visa filing and bank documentation for ${COUNTRY_COUNT_WORD} countries.`,
        ...(contact.email ? { email: contact.email } : {}),
        ...(phones.length ? { telephone: phones[0] } : {}),
        address: {
          "@type": "PostalAddress",
          streetAddress:
            contact.address ??
            "GIIT Building, Mymensingh Road, Kumudini College Gate",
          addressLocality: "Tangail",
          addressCountry: "BD",
        },
        /* From content.contact.schedule, the same data that drives the
         * Contact page's live badge and week strip. Stated as data rather
         * than parsed out of the hours sentence, because a parser that
         * mis-reads opening hours publishes a wrong promise. */
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: openDayNames(schedule),
            opens: schedule.opens,
            closes: schedule.closes,
          },
        ],
        areaServed: { "@type": "Country", name: "Bangladesh" },
        sameAs: [] as string[],
      },
      {
        "@type": "WebSite",
        "@id": site,
        // With the slash, to match the home page's canonical exactly.
        url: `${SITE_URL}/`,
        name: "Study Hub BD",
        /* The names people actually type, so the result can carry the
         * brand as its site name rather than a bare domain. */
        alternateName: ["StudyHub BD", "Study Hub Bangladesh"],
        publisher: { "@id": org },
        inLanguage: "en",
      },
    ],
  };
}

/** The IELTS page describes a real taught course, which is its own type. */
export function ieltsCourse() {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    /* Named as the page names it: the programme heading and the hero
     * both say the course is taught at Speakeasy. */
    name: "Speakeasy IELTS course",
    description:
      "IELTS coaching for Listening, Reading, Writing and Speaking, with a mock test, taught at Speakeasy, the in-house IELTS and English centre of Study Hub BD in Tangail.",
    url: `${SITE_URL}/ielts`,
    provider: { "@id": `${SITE_URL}/#organization` },
    /* Google requires a hasCourseInstance with a mode and schedule, or it
     * ignores the Course entirely. Onsite, because that is what it is. */
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Onsite",
      location: {
        "@type": "Place",
        name: "Study Hub BD",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Tangail",
          addressCountry: "BD",
        },
      },
    },
  };
}

/** Breadcrumbs for any page below the root. */
export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${SITE_URL}${t.path === "/" ? "/" : t.path}`,
    })),
  };
}

/** Only call this with questions and answers that are ON the page. */
export function faq(items: { q: string; a: string }[]) {
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(i => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}
