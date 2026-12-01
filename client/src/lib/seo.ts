import siteContent from "../../../content/site-content.json";
import { cleanSchedule, describeDays, describeTimes } from "./officeHours";

/* ====================================================================== *
 *  PER-PAGE METADATA                                                   *
 *                                                                        *
 *  Until now every route shipped the one <title> and description baked   *
 *  into index.html, because a single-page app never reloads the document,*
 *  so /ielts, /contact and /destinations all announced themselves as    *
 *  the home page. Search engines showed one title for the whole site and *
 *  wrote their own snippets, and there was no canonical at all.          *
 *                                                                        *
 *  This file is the one place that knows what each page is called. It is *
 *  also the source the sitemap is generated from (see vite.config.ts), so *
 *  a new public route cannot appear in one and be missing from the other. *
 * ====================================================================== */

/** Where the site really lives. Override at build time for another host:
 *  `VITE_SITE_URL=https://staging.example.com npm run build`. No trailing
 *  slash, every path below is joined to it directly. */
export const SITE_URL = (
  import.meta.env?.VITE_SITE_URL ?? "https://studyhubbd.com"
).replace(/\/+$/, "");

/** The picture a link preview shows. Open Graph requires an ABSOLUTE url:
 *  a path like "/images/logo.png" is silently dropped by WhatsApp, Facebook
 *  and LinkedIn, which is why shares of this site showed no image at all. */
export const OG_IMAGE = `${SITE_URL}/images/og-cover.jpg`;

/** The office hours, from the built-in copy of content.contact.schedule.
 *  This file runs at BUILD time too (the static pages and the sitemap), so
 *  an hours change saved in the admin reaches this description only on the
 *  next build; the page itself shows the saved hours at once. */
const OFFICE = cleanSchedule(siteContent.contact.schedule);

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

/** The country pages, which share a shape. A slug is a route: add one here
 *  and it is in the sitemap and the page titles on the next build. Declared
 *  above PAGES because the descriptions below count it. */
export const COUNTRY_SLUGS = [
  "australia",
  "canada",
  "cyprus",
  "denmark",
  "finland",
  "france",
  "germany",
  "italy",
  "japan",
  "lithuania",
  "malaysia",
  "malta",
  "russia",
  "south-korea",
  "united-kingdom",
  "usa",
] as const;

/** "sixteen" for 16. The same words as countWord() in lib/countries.ts,
 *  repeated here because that module imports React and the CMS context,
 *  and this one also runs in Node at build time (vite.config.ts). */
const COUNT_WORDS = [
  "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
  "eighteen", "nineteen", "twenty",
];
export const COUNTRY_COUNT_WORD = COUNT_WORDS[COUNTRY_SLUGS.length] ?? String(COUNTRY_SLUGS.length);

/* Descriptions are written to be read in a result list, not stuffed: one
 * sentence saying what is on the page and where the office is, around
 * 150 characters, because that is roughly what Google shows. */
export const PAGES: Record<string, PageSeo> = {
  "/": {
    title: "Study abroad consultants in Bangladesh | Study Hub BD",
    description:
      `Study abroad with one team: course and country advice, university applications, IELTS at Speakeasy, the visa file and bank papers, for ${COUNTRY_COUNT_WORD} countries.`,
  },
  "/about": {
    title: "About Study Hub BD | Study abroad and Speakeasy IELTS",
    description:
      "Meet the team behind Study Hub BD: one consultancy for course and country choice, university applications and visa files, with Speakeasy, our in-house IELTS and English centre, in Tangail, Bangladesh.",
  },
  "/services": {
    title: "Admissions, visa and Speakeasy IELTS | Study Hub BD",
    description:
      "Course and university choice, applications, document checks, visa files and bank statements, plus IELTS and English classes at Speakeasy in Tangail.",
  },
  "/ielts": {
    title: "IELTS preparation at Speakeasy | Study Hub BD",
    description:
      "IELTS preparation at Speakeasy, the Study Hub BD English centre: a one-month course of 12 classes with a mock test, and a band calculator to check your score.",
  },
  "/destinations": {
    title: "Study abroad destinations from Bangladesh | Study Hub BD",
    description:
      `Compare ${COUNTRY_COUNT_WORD} study abroad destinations by intake month, teaching language, tuition and living costs, with a full guide to each country's visa and work rules.`,
  },
  "/success-stories": {
    title: "Student success stories | Study Hub BD",
    description:
      "Students Study Hub BD has placed at universities abroad: where they went, the universities that took them, and what they said about the whole process.",
  },
  "/contact": {
    title: "Contact Study Hub BD | Call, WhatsApp, email or visit",
    description:
      "Talk to a study abroad counsellor by phone, WhatsApp or email, or walk in to our office at the GIIT Building, Mymensingh Road, Tangail. " +
      `Open ${describeDays(OFFICE)}, ${describeTimes(OFFICE)}.`,
  },

  /* Legal. Indexed, a consultancy's terms being findable is a good thing. */
  "/privacy": {
    title: "Privacy policy | Study Hub BD",
    description:
      "What Study Hub BD collects from students, why, how long it is kept, who it is shared with, and how to ask for a copy of your data or for its deletion.",
  },
  "/terms": {
    title: "Terms of service | Study Hub BD",
    description:
      "The terms between a student and Study Hub BD: what the office does, what it does not promise, the fees, your obligations, and how either side can stop.",
  },
  "/refunds": {
    title: "Refund policy | Study Hub BD",
    description:
      "When a fee paid to Study Hub BD can be refunded, when it cannot, how the four stages of the work are treated, and how long a refund takes once agreed.",
  },
  "/complaints": {
    title: "Complaints procedure | Study Hub BD",
    description:
      "How to complain to Study Hub BD, who reads your complaint, how long a reply takes, and what you can do next if our answer does not settle the matter.",
  },
  "/cookies": {
    title: "Cookies and local storage | Study Hub BD",
    description:
      "This website sets no tracking cookies. What it does keep in your own browser, why each item is needed, and how you can clear it whenever you like.",
  },
  "/data-processing": {
    title: "How your data is processed | Study Hub BD",
    description:
      "The detail behind the Study Hub BD privacy policy: the lawful basis for each kind of student data, the processors we use, and where the data is stored.",
  },

  /* Signed-in surfaces. Never indexed: these pages hold one student's
   * application, their documents and their thread with the office. */
  "/student/login": {
    title: "Student sign-in | Study Hub BD",
    description:
      "Sign in to follow your application, your documents and your messages.",
    noindex: true,
    unlisted: true,
  },
  "/student": { title: "Your application | Study Hub BD", description: "", noindex: true, unlisted: true },
  "/student/documents": { title: "Your documents | Study Hub BD", description: "", noindex: true, unlisted: true },
  "/student/messages": { title: "Your messages | Study Hub BD", description: "", noindex: true, unlisted: true },
  "/student/notifications": { title: "Your notifications | Study Hub BD", description: "", noindex: true, unlisted: true },
};

const COUNTRY_NAME: Record<string, string> = {
  australia: "Australia",
  canada: "Canada",
  cyprus: "Cyprus",
  denmark: "Denmark",
  finland: "Finland",
  france: "France",
  germany: "Germany",
  italy: "Italy",
  japan: "Japan",
  lithuania: "Lithuania",
  malaysia: "Malaysia",
  malta: "Malta",
  russia: "Russia",
  "south-korea": "South Korea",
  "united-kingdom": "the United Kingdom",
  usa: "the United States",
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
      title: `Study in ${name} from Bangladesh | Study Hub BD`,
      description: `Study in ${name} from Bangladesh: tuition and living costs, intakes, universities, the student visa and work rights, and how Study Hub BD prepares your file.`,
    };
  }

  /* An unknown path is the 404 page. Give it the brand title and keep it
   * out of the index rather than letting it inherit the home page's. */
  return {
    title: "Page not found | Study Hub BD",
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
