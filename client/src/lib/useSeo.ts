import { useEffect } from "react";
import { useLocation } from "wouter";
import { OG_IMAGE, SITE_URL, seoFor } from "./seo";

/* Applies the metadata for the current route to the document head.
 *
 * A single-page app never reloads the document, so whatever index.html
 * shipped stays on screen for every route unless something changes it.
 * Called once from App, so a new route is covered the moment it is added
 * to seo.ts — nothing to remember per page. */

function meta(selector: string, attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);

  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useSeo() {
  const [path] = useLocation();

  useEffect(() => {
    const page = seoFor(path);
    const url = `${SITE_URL}${path === "/" ? "" : path.replace(/\/+$/, "")}`;

    document.title = page.title;
    meta('meta[name="description"]', "name", "description", page.description);

    /* Canonical. Without one, the same page reachable with a tracking query
     * or a trailing slash is three pages to a crawler, and the published
     * preview host competes with the real domain for the same content. */
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = url;

    /* The portal is one student's application, documents and messages.
     * It must never be in an index, and robots.txt alone does not promise
     * that for a page someone has already linked to. */
    meta('meta[name="robots"]', "name", "robots", page.noindex ? "noindex, nofollow" : "");

    meta('meta[property="og:title"]', "property", "og:title", page.title);
    meta('meta[property="og:description"]', "property", "og:description", page.description);
    meta('meta[property="og:url"]', "property", "og:url", url);
    meta('meta[property="og:image"]', "property", "og:image", OG_IMAGE);
    meta('meta[name="twitter:title"]', "name", "twitter:title", page.title);
    meta('meta[name="twitter:description"]', "name", "twitter:description", page.description);
    meta('meta[name="twitter:image"]', "name", "twitter:image", OG_IMAGE);
  }, [path]);
}
