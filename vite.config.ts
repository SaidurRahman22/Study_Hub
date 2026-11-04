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