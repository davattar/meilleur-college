// Generates public/sitemap.xml from the static, stable routes of the app.
// School detail pages (/college/:uai) are not enumerated here — there are
// tens of thousands of them and no server-side rendering to make listing
// them meaningful; Google discovers them by crawling the internal links
// from the ranking pages instead. Re-run this (via `npm run build`,
// which calls it automatically) whenever CITIES changes.
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// SITE_URL should point at your real production domain once you have one
// (a custom domain reads far better in search results than the raw
// Cloud Run URL). Override at build time with: SITE_URL=https://example.fr npm run build
const SITE_URL = process.env.SITE_URL || "https://davattar.github.io/meilleur-college";

// Lightweight re-parse of src/data/cities.ts slugs so this script has no
// TypeScript/build-tool dependency of its own.
const citiesSource = readFileSync(path.join(__dirname, "../src/data/cities.ts"), "utf-8");
const slugs = [...citiesSource.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);

const staticRoutes = ["/", "/classement", "/methodologie", ...slugs.map((s) => `/classement/${s}`)];

const urls = staticRoutes
  .map((route) => {
    const priority = route === "/" ? "1.0" : route === "/classement" ? "0.9" : "0.7";
    return `  <url>\n    <loc>${SITE_URL}${route}</loc>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

writeFileSync(path.join(__dirname, "../public/sitemap.xml"), xml);
console.log(`sitemap.xml generated with ${staticRoutes.length} URLs (SITE_URL=${SITE_URL})`);
