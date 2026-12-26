import { useEffect } from "react";
import {
  SITE_CONFIG,
  buildStructuredData,
  getCanonicalUrl,
} from "../../seo/seoConfig";

const JSON_LD_ID = "innoinventive-jsonld";

function upsertMeta(selector, attributes, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

/**
 * Updates document <head> SEO tags in place so build-time pre-rendered meta
 * tags and client-side SPA navigations never create duplicate tags.
 */
const SiteSEO = ({ seo }) => {
  useEffect(() => {
    const canonicalUrl = getCanonicalUrl(seo.path);
    const robots = seo.robots || "index, follow";
    const ogType = seo.ogType || "website";

    document.title = seo.title;
    upsertMeta('meta[name="description"]', { name: "description" }, seo.description);
    upsertMeta('meta[name="robots"]', { name: "robots" }, robots);

    const isNoindex = robots.startsWith("noindex");
    const existingCanonical = document.head.querySelector('link[rel="canonical"]');
    if (isNoindex) {
      existingCanonical?.remove();
    } else {
      upsertLink("canonical", canonicalUrl);
    }

    // Open Graph
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, SITE_CONFIG.name);
    upsertMeta('meta[property="og:locale"]', { property: "og:locale" }, SITE_CONFIG.locale);
    upsertMeta('meta[property="og:type"]', { property: "og:type" }, ogType);
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, seo.title);
    upsertMeta('meta[property="og:description"]', { property: "og:description" }, seo.description);
    upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    upsertMeta('meta[property="og:image"]', { property: "og:image" }, SITE_CONFIG.ogImageUrl);
    upsertMeta('meta[property="og:image:width"]', { property: "og:image:width" }, "1200");
    upsertMeta('meta[property="og:image:height"]', { property: "og:image:height" }, "630");
    upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }, SITE_CONFIG.ogImageAlt);

    // Twitter Card
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, seo.title);
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, seo.description);
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image" }, SITE_CONFIG.ogImageUrl);
    upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt" }, SITE_CONFIG.ogImageAlt);

    // JSON-LD Structured Data
    const existingScript = document.getElementById(JSON_LD_ID);
    if (isNoindex) {
      existingScript?.remove();
      return;
    }

    const structuredData = JSON.stringify(buildStructuredData(seo));
    if (existingScript) {
      existingScript.textContent = structuredData;
    } else {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = JSON_LD_ID;
      script.textContent = structuredData;
      document.head.appendChild(script);
    }
  }, [seo]);

  return null;
};

export default SiteSEO;
