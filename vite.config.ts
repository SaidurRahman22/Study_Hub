import tailwindcss from "@tailwindcss/vite";
import svgr from "@svgr/rollup";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "path";
import { defineConfig } from "vite";
import { vitePluginManusRuntime } from "vite-plugin-manus-runtime";

// svgr lets the admin template import .svg files as React components, which
// seven of its files do.
const plugins = [svgr(), react(), tailwindcss()];

/* The preview runtime is a development tool and must not ship.
 *
 * It injects a ~366 KB inline <script> into index.html AND admin.html, which
 * took the built HTML from 2 KB to 369 KB. Two problems with that in
 * production, beyond the weight:
 *
 *  1. It makes a real Content-Security-Policy impossible. A policy strong
 *     enough to stop injected script has to forbid inline script, and this is
 *     one enormous inline script, so the page would simply stop working.
 *  2. It is an iframe bridge. It listens for window "message" events and acts
 *     on them after checking only a type field, with no check of
 *     event.origin, and it posts back with a "*" target origin. On /admin the
 *     page it is bridging holds student records.
 *
 * It is genuinely useful while developing, so it stays in the dev server.
 *
 * The test is for development explicitly, not "not production". If NODE_ENV
 * is ever unset, by a CI runner or a one-off build command, the safe outcome
 * is to leave the runtime out rather than to ship it.
 */
if (process.env.NODE_ENV === "development") {
  plugins.push(vitePluginManusRuntime());
}

/* robots.txt and sitemap.xml, generated from the same route table the app
 * titles itself from (client/src/lib/seo.ts).
 *
 * Generated rather than committed so the two can never disagree: a route
 * added to seo.ts is in the sitemap on the next build, and one removed
 * stops being advertised. Hand-written copies of a route list go stale the
 * first week.
 *
 * Both files must sit at the domain root to have any effect, which is why
 * this is skipped for a sub-folder build. */
plugins.push({
  name: "studyhub-robots-and-sitemap",
  apply: "build",
  async generateBundle() {
    const { SITE_URL, publicPaths } = await import("./client/src/lib/seo");

    if ((process.env.APP_BASE || "/") !== "/") return;

    const today = new Date().toISOString().slice(0, 10);
    const urls = publicPaths()
      .map(p => {
        const loc = `${SITE_URL}${p === "/" ? "/" : p}`;
        const priority = p === "/" ? "1.0" : p.startsWith("/destinations/") ? "0.6" : "0.8";
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
      })
      .join("\n");

    this.emitFile({
      type: "asset",
      fileName: "sitemap.xml",
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    });

    /* The portal and the admin are disallowed here as well as marked
     * noindex in the document. The two do different jobs: noindex removes a
     * page already found, robots.txt stops it being crawled at all. */
    this.emitFile({
      type: "asset",
      fileName: "robots.txt",
      source: [
        "User-agent: *",
        "Allow: /",
        "Disallow: /student",
        "Disallow: /student/",
        "Disallow: /admin",
        "Disallow: /admin/",
        "",
        `Sitemap: ${SITE_URL}/sitemap.xml`,
        "",
      ].join("\n"),
    });
  },
});

/* A real HTML document per public route, for crawlers that do not run
 * JavaScript.
 *
 * The app is a single-page app, so every route used to be answered with the
 * one index.html and its one site-wide <title>. The per-route title,
 * description, canonical and JSON-LD were only applied at runtime (useSeo.ts
 * and StructuredData.tsx), which a link preview never sees and Google sees
 * only on its delayed rendering pass, if at all.
 *
 * For every path publicPaths() lists, this writes <path>/index.html: the
 * built index.html with the head rewritten for that route. Everything else
 * (the script and style tags Vite produced, the body) is left byte for byte,
 * so the app boots exactly as before. A static server finds
 * dist/public/about/index.html for /about (nginx through `$uri/`, Cloudflare
 * Pages natively); any path not written here still falls back to the SPA
 * index.html, where the 404 page sets its own noindex at runtime.
 *
 * The site-level JSON-LD graph (the organisation and the website) goes in
 * every one of these documents as <script id="ld-site">. StructuredData.tsx
 * finds that tag and refreshes it from the live CMS content rather than
 * adding a second copy; the per-page extras (breadcrumbs, the IELTS course
 * and FAQ) stay runtime-only. */
plugins.push({
  name: "studyhub-static-route-heads",
  apply: "build",
  enforce: "post",
  async generateBundle(_options, bundle) {
    const { SITE_URL, OG_IMAGE, publicPaths, seoFor } = await import("./client/src/lib/seo");
    const { siteGraph } = await import("./client/src/lib/structuredData");

    const shell = bundle["index.html"];
    if (!shell || shell.type !== "asset" || typeof shell.source !== "string") {
      return this.error("studyhub-static-route-heads: the built index.html was not found in the bundle");
    }
    const template = shell.source;

    const content = JSON.parse(
      fs.readFileSync(path.resolve(import.meta.dirname, "content", "site-content.json"), "utf8"),
    );
    // The same merge StructuredData.tsx makes: one set of contact details,
    // edited in Settings, over the Contact page's own block.
    const graph = siteGraph({
      ...(content.contact ?? {}),
      phone1: content.global?.phone1,
      phone2: content.global?.phone2,
      email: content.global?.email,
      address: content.global?.address,
    });
    // "<" escaped so no string in the content can close the script early.
    const ldSite =
      `<script type="application/ld+json" id="ld-site">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`;

    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    /* Each rewrite must find its tag. If index.html is ever edited and a tag
     * disappears, the build fails here instead of quietly shipping pages
     * that all claim to be the home page. */
    const swap = (html: string, pattern: RegExp, replacement: string, what: string) => {
      if (!pattern.test(html)) {
        this.error(`studyhub-static-route-heads: index.html has no ${what} to rewrite`);
      }
      return html.replace(pattern, replacement);
    };
    const setMeta = (html: string, attr: "name" | "property", key: string, value: string) =>
      swap(
        html,
        new RegExp(`<meta\\b[^>]*\\b${attr}="${key}"[^>]*>`),
        `<meta ${attr}="${key}" content="${esc(value)}" />`,
        `<meta ${attr}="${key}">`,
      );

    const render = (route: string) => {
      const page = seoFor(route);
      const url = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`;
      let html = template;
      html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`, "<title>");
      html = setMeta(html, "name", "description", page.description);
      html = swap(
        html,
        /<link\b[^>]*\brel="canonical"[^>]*>/,
        `<link rel="canonical" href="${esc(url)}" />`,
        '<link rel="canonical">',
      );
      html = setMeta(html, "property", "og:url", url);
      html = setMeta(html, "property", "og:title", page.title);
      html = setMeta(html, "property", "og:description", page.description);
      html = setMeta(html, "property", "og:image", OG_IMAGE);
      html = setMeta(html, "name", "twitter:title", page.title);
      html = setMeta(html, "name", "twitter:description", page.description);
      html = setMeta(html, "name", "twitter:image", OG_IMAGE);
      if (html.includes('id="ld-site"')) {
        this.error("studyhub-static-route-heads: index.html already carries an ld-site script");
      }
      return swap(html, /<\/head>/, `  ${ldSite}\n  </head>`, "</head>");
    };

    for (const route of publicPaths()) {
      if (route === "/") {
        // The home page is also the SPA fallback for every other path.
        shell.source = render("/");
      } else {
        this.emitFile({
          type: "asset",
          fileName: `${route.replace(/^\/+/, "")}/index.html`,
          source: render(route),
        });
      }
    }
  },
});

/**
 * Where the site will be served from.
 *
 * Vercel serves it at the domain root, so "/" is the default. XAMPP's htdocs
 * is usually shared with other projects, so the site goes in a sub-folder
 * there and every asset URL has to carry that prefix:
 *
 *   set APP_BASE=/studyhub/ && npm run build     (cmd)
 *   $env:APP_BASE="/studyhub/"; npm run build    (PowerShell)
 *
 * then copy dist/public into C:\xampp\htdocs\studyhub and open
 * http://localhost/studyhub/. Keep the leading and trailing slashes.
 */
const base = process.env.APP_BASE || "/";

export default defineConfig({
  base,
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
      // The vendored admin template writes its internal imports as
      // "src/components/..." (212 of them). This points that prefix at the
      // template's own folder rather than the site's source.
      src: path.resolve(import.meta.dirname, "client", "src", "tailadmin"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        // The public site.
        main: path.resolve(import.meta.dirname, "client", "index.html"),
        // The admin, built as its own document so the template's stylesheet
        // never meets the site's. See client/admin.html.
        admin: path.resolve(import.meta.dirname, "client", "admin.html"),
      },
    },
  },
  server: {
    port: 3000,
    strictPort: false, // Will find next available port if 3000 is busy
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1",
    ],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});