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
 * already says all of this to people — which is the rule that keeps it the
 * right side of cloaking. */
const TAG_ID = "shb-structured-data";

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

    const blocks: unknown[] = [siteGraph(content.contact ?? {})];

    if (clean === "/ielts") blocks.push(ieltsCourse());

    if (clean !== "/") {
      blocks.push(
        breadcrumbs([
          { name: "Home", path: "/" },
          { name: page.title.split(" — ")[0], path: clean },
        ]),
      );
    }

    /* The FAQ block is the one most worth having and the easiest to abuse:
     * it only goes out when the questions are genuinely rendered on this
     * page, read from the same content the page renders. */
    const onPageFaq = (content as { faq?: { question?: string; answer?: string }[] }).faq;
    if (clean === "/" && Array.isArray(onPageFaq)) {
      const items = onPageFaq
        .filter(f => f?.question && f?.answer)
        .map(f => ({ q: String(f.question), a: String(f.answer) }));
      const block = faq(items);
      if (block) blocks.push(block);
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
