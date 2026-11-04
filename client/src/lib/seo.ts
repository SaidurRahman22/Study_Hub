/* ====================================================================== *
 *  PER-PAGE METADATA                                                     *
 *                                                                        *
 *  Until now every route shipped the one <title> and description baked   *
 *  into index.html, because a single-page app never reloads the document *
 *  — so /ielts, /contact and /destinations all announced themselves as   *
 *  the home page. Search engines showed one title for the whole site and *
 *  wrote their own snippets, and there was no canonical at all.          *
 *                                                                        *
 *  This file is the one place that knows what each page is called. It is *
 *  also the source the sitemap is generated from (see vite.config.ts), so *
 *  a new public route cannot appear in one and be missing from the other. *
 * ====================================================================== */

/** Where the site really lives. Override at build time for another host:
 *  `VITE_SITE_URL=https://staging.example.com npm run build`. No trailing
 *  slash — every path below is joined to it directly. */
export const SITE_URL = (
  import.meta.env?.VITE_SITE_URL ?? "https://studyhubbd.com"
).replace(/\/+$/, "");

/** The picture a link preview shows. Open Graph requires an ABSOLUTE url:
 *  a path like "/images/logo.png" is silently dropped by WhatsApp, Facebook
 *  and LinkedIn, which is why shares of this site showed no image at all. */
export const OG_IMAGE = `${SITE_URL}/images/og-cover.jpg`;

export type PageSeo = {
  /** The full <title>. Written out rather than templated, because a good
   *  title is not "page name | brand" for every page. */
  title: string;
  description: string;
  /** Keep it out of search results: the portal and the admin. */
  noindex?: boolean;
  /** Left out of the sitemap, but still given a title and a canonical. */
  unlisted?: boolean;
};

/* Descriptions are written to be read in a result list, not stuffed: one
 * sentence saying what is on the page and where the office is, around
 * 150 characters, because that is roughly what Google shows. */
export const PAGES: Record<string, PageSeo> = {
  "/": {
    title: "Study Hub BD, study abroad from Tangail",
    description:
      "A study-abroad consultancy in Tangail: IELTS preparation, university admissions, visa filing and bank support for ten countries.",
  },
  "/about": {
    title: "About the office — Study Hub BD, Tangail",
    description:
      "Who runs Study Hub BD, where the office is, and how it works with students in Tangail from the first conversation to departure.",
  },
  "/services": {
    title: "Admissions, visa and bank support — Study Hub BD",
    description:
      "What the office actually does: course and university selection, the application, document checks, the visa file and bank statements.",
  },
  "/ielts": {
    title: "IELTS preparation in Tangail — Study Hub BD",
    description:
      "IELTS coaching for all four papers, with mock tests and a band calculator so you can see where you stand before you book the test.",
  },
  "/destinations": {
    title: "Ten study destinations — Study Hub BD",
    description:
      "The countries Study Hub BD files for, with entry requirements, costs and intakes: the UK, Canada, Australia, Japan, Russia and more.",
  },
  "/success-stories": {
    title: "Students the office has placed — Study Hub BD",
    description:
      "Students from Tangail now studying abroad, the universities that took them, and what they said about the process.",
  },
  "/contact": {
    title: "Visit or call the Tangail office — Study Hub BD",
    description:
      "Study Hub BD, GIIT Building, Mymensingh Road, at the Kumudini College gate, Tangail. Open Saturday to Thursday, 10:00 to 18:00.",
  },

  /* Legal. Indexed — a consultancy's terms being findable is a good thing. */
  "/privacy": {
    title: "Privacy policy — Study Hub BD",
    description:
      "What Study Hub BD collects from students, why, how long it is kept, who it is shared with, and how to ask for a copy or deletion.",
  },
  "/terms": {
    title: "Terms of service — Study Hub BD",
    description:
      "The terms between a student and Study Hub BD: what the office does, what it does not promise, fees, and how either side can stop.",
  },
  "/refunds": {
    title: "Refund policy — Study Hub BD",
    description:
      "When a fee paid to Study Hub BD is refundable, when it is not, and how long a refund takes once it is agreed.",
  },
  "/complaints": {
    title: "Complaints — Study Hub BD",
    description:
      "How to complain to Study Hub BD, who will read it, how long a reply takes, and what to do if the answer does not settle it.",
  },
  "/cookies": {
    title: "Cookies and local storage — Study Hub BD",
    description:
      "This site sets no tracking cookies. What it does keep on your own device, why, and how to clear it.",
  },
  "/data-processing": {
    title: "How your data is processed — Study Hub BD",
    description:
      "The detail behind the privacy policy: the lawful basis for each kind of student data, the processors used, and where it is stored.",
  },

  /* Signed-in surfaces. Never indexed: these pages hold one student's
   * application, their documents and their thread with the office. */
  "/student/login": {
    title: "Student sign-in — Study Hub BD",
    description: "Sign in to follow your application, your documents and your messages.",
    noindex: true,
    unlisted: true,
  },
  "/student": { title: "Your application — Study Hub BD", description: "", noindex: true, unlisted: true },
  "/student/documents": { title: "Your documents — Study Hub BD", description: "", noindex: true, unlisted: true },
  "/student/messages": { title: "Your messages — Study Hub BD", description: "", noindex: true, unlisted: true },
  "/student/notifications": { title: "Your notifications — Study Hub BD", description: "", noindex: true, unlisted: true },
};

/** The ten country pages, which share a shape. */
export const COUNTRY_SLUGS = [
  "australia",
  "canada",
  "cyprus",
  "denmark",
  "italy",
  "japan",
  "malta",
  "russia",
  "south-korea",
  "united-kingdom",
] as const;

const COUNTRY_NAME: Record<string, string> = {
  australia: "Australia",
  canada: "Canada",
  cyprus: "Cyprus",
  denmark: "Denmark",
  italy: "Italy",
  japan: "Japan",
  malta: "Malta",
  russia: "Russia",
  "south-korea": "South Korea",
  "united-kingdom": "the United Kingdom",
};

/** Metadata for a path, including the dynamic country routes. */
export function seoFor(path: string): PageSeo {
  const clean = path.replace(/\/+$/, "") || "/";

  const exact = PAGES[clean];
  if (exact) return exact;

  const country = /^\/destinations\/([a-z-]+)$/.exec(clean)?.[1];
  if (country && COUNTRY_NAME[country]) {
    const name = COUNTRY_NAME[country];
    return {
      title: `Study in ${name} from Bangladesh — Study Hub BD`,
      description: `Studying in ${name} from Tangail: entry requirements, tuition and living costs, intakes, and the visa Study Hub BD files for you.`,
    };
  }

  /* An unknown path is the 404 page. Give it the brand title and keep it
   * out of the index rather than letting it inherit the home page's. */
  return {
    title: "Page not found — Study Hub BD",
    description: "",
    noindex: true,
    unlisted: true,
  };
}

/** Every path that belongs in the sitemap. */
export function publicPaths(): string[] {
  const listed = Object.entries(PAGES)
    .filter(([, v]) => !v.unlisted && !v.noindex)
    .map(([k]) => k);

  return [...listed, ...COUNTRY_SLUGS.map(s => `/destinations/${s}`)];
}
