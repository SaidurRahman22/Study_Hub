import { useEffect } from "react";
import { useLocation } from "wouter";
import { useCms } from "@/contexts/CmsContext";
import {
  breadcrumbs,
  faq,
  ieltsCourse,
  siteGraph,
} from "@/lib/structuredData";
import { seoFor } from "@/lib/seo";

/* Injects the JSON-LD for whichever route is showing.
 *
 * In <head>, in one tag, replaced on navigation. A single-page app never
 * reloads the document, so without the replace a crawler that follows a
 * client-side link reads the home page's graph on the IELTS page.
 *
 * It renders nothing itself: structured data is for machines, and the page
 * already says all of this to people, which is the rule that keeps it the
 * right side of cloaking. */
const TAG_ID = "shb-structured-data";
const STATIC_SITE_ID = "ld-site";

export default function StructuredData() {
  const [path] = useLocation();
  const { content } = useCms();

  useEffect(() => {
    const clean = path.replace(/\/+$/, "") || "/";
    const page = seoFor(clean);

    // Never describe a page we are also telling crawlers not to index.
    if (page.noindex) {
      document.getElementById(TAG_ID)?.remove();
      return;
    }

    const graph = siteGraph({
      ...(content.contact ?? {}),
      // one set of contact details, edited in Settings
      phone1: content.global.phone1,
      phone2: content.global.phone2,
      email: content.global.email,
      address: content.global.address,
    });

    /* The built HTML of every public page already carries the site graph
     * as <script id="ld-site"> (see "studyhub-static-route-heads" in
     * vite.config.ts), written from the content as it was at build time.
     * Refresh that tag from the live CMS content instead of adding a second
     * copy; only without it (the dev server) does the graph go in our own. */
    const blocks: unknown[] = [];
    const staticSite = document.getElementById(STATIC_SITE_ID);
    if (staticSite) staticSite.textContent = JSON.stringify(graph);
    else blocks.push(graph);

    if (clean === "/ielts") blocks.push(ieltsCourse());

    if (clean !== "/") {
      blocks.push(
        breadcrumbs([
          { name: "Home", path: "/" },
          { name: page.title.split(" | ")[0], path: clean },
        ]),
      );
    }

    /* The FAQ block is the one most worth having and the easiest to abuse:
     * it only goes out on the page that renders the questions (IELTS), read
     * from the same CMS items IeltsFaq.tsx shows, with the same filter. */
    const onPageFaq = content.ielts?.faq?.items;
    if (clean === "/ielts" && Array.isArray(onPageFaq)) {
      const items = onPageFaq
        .filter(f => f?.question && f?.answer)
        .map(f => ({ q: String(f.question), a: String(f.answer) }));
      const block = faq(items);
      if (block) blocks.push(block);
    }

    // The home page with the static graph in place has nothing else to add.
    if (!blocks.length) {
      document.getElementById(TAG_ID)?.remove();
      return;
    }

    let tag = document.getElementById(TAG_ID) as HTMLScriptElement | null;
    if (!tag) {
      tag = document.createElement("script");
      tag.id = TAG_ID;
      tag.type = "application/ld+json";
      document.head.appendChild(tag);
    }
    tag.textContent = JSON.stringify(blocks.length === 1 ? blocks[0] : blocks);
  }, [path, content]);

  return null;
}
