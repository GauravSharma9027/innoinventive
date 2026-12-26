import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PAGE_SEO,
  SITE_CONFIG,
  buildStructuredData,
  getCanonicalUrl,
} from "../src/seo/seoConfig.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "../dist");
const templatePath = path.join(distDir, "index.html");

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildHeadTags(seo) {
  const canonicalUrl = getCanonicalUrl(seo.path);
  const robots = seo.robots || "index, follow";
  const isNoindex = robots.startsWith("noindex");
  const ogType = seo.ogType || "website";

  const tags = [
    `<title>${escapeAttr(seo.title)}</title>`,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="robots" content="${escapeAttr(robots)}" />`,
  ];

  if (!isNoindex) {
    tags.push(`<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`);
  }

  tags.push(
    `<meta property="og:site_name" content="${escapeAttr(SITE_CONFIG.name)}" />`,
    `<meta property="og:locale" content="${escapeAttr(SITE_CONFIG.locale)}" />`,
    `<meta property="og:type" content="${escapeAttr(ogType)}" />`,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeAttr(SITE_CONFIG.ogImageUrl)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeAttr(SITE_CONFIG.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(SITE_CONFIG.ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeAttr(SITE_CONFIG.ogImageAlt)}" />`,
  );

  if (!isNoindex) {
    const jsonLd = JSON.stringify(buildStructuredData(seo));
    tags.push(`<script type="application/ld+json" id="innoinventive-jsonld">${jsonLd}</script>`);
  }

  return tags.join("\n    ");
}

const template = fs.readFileSync(templatePath, "utf8");
const routesToRender = Object.values(PAGE_SEO).filter((entry) => Boolean(entry.outputFile));

for (const seo of routesToRender) {
  const html = template.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => buildHeadTags(seo),
  );
  const outPath = path.join(distDir, seo.outputFile);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
  console.log(`[prerender-meta] Wrote dist/${seo.outputFile} -> ${seo.path}`);
}
