import { SERVICES_DATA } from "../pages/services/data/servicesData.js";

export const SITE_CONFIG = {
  name: "InnoInventive",
  url: "https://innoinventive.com",
  email: "hello@innoinventive.com",
  linkedIn: "https://www.linkedin.com/company/innoinventive/",
  logoUrl: "https://innoinventive.com/favicon.png",
  ogImageUrl: "https://innoinventive.com/og-image.png",
  ogImageAlt: "InnoInventive — Web Development, Apps & AI Business Automation",
  locale: "en_US",
  description:
    "InnoInventive builds AI business automation solutions, custom web and mobile applications, API integrations, and digital growth systems.",
};

export const VERIFIED_SERVICES = SERVICES_DATA.map((service) => ({
  name: service.title,
  description: service.description,
  url: `${SITE_CONFIG.url}${service.path}`,
}));

const SERVICE_DETAIL_SEO = Object.fromEntries(
  SERVICES_DATA.map((service) => [
    `service_${service.slug}`,
    {
      outputFile: `services/${service.slug}.html`,
      title: service.seoTitle,
      description: service.seoDescription,
      path: service.path,
      ogType: "website",
      pageType: "WebPage",
      breadcrumbName: service.title,
      parentBreadcrumb: { name: "Services", path: "/services" },
      serviceSchema: {
        name: service.title,
        description: service.description,
      },
      robots: "index, follow",
    },
  ]),
);

export const PAGE_SEO = {
  home: {
    outputFile: "index.html",
    title: "AI Business Automation, Web & App Development | InnoInventive",
    description:
      "InnoInventive builds AI business automation, custom web and mobile apps, and API integrations that reduce manual work and support business growth.",
    path: "/",
    ogType: "website",
    pageType: "WebPage",
    breadcrumbName: "Home",
    robots: "index, follow",
  },
  about: {
    outputFile: "about.html",
    title: "About InnoInventive | Web, App & AI Automation Company",
    description:
      "Meet InnoInventive, a digital solutions company building custom websites, web and mobile apps, and workflow automation systems tailored to business goals.",
    path: "/about",
    ogType: "website",
    pageType: "AboutPage",
    breadcrumbName: "About Us",
    robots: "index, follow",
  },
  services: {
    outputFile: "services.html",
    title: "Web, App, AI Automation & SEO Services | InnoInventive",
    description:
      "Explore InnoInventive services: custom web and mobile apps, AI workflow automation, API integrations, e-commerce, UI/UX design, SEO, and analytics.",
    path: "/services",
    ogType: "website",
    pageType: "WebPage",
    breadcrumbName: "Services",
    robots: "index, follow",
    includeServicesSchema: true,
  },
  automationStudio: {
    outputFile: "automation-studio.html",
    title: "Interactive Automation Studio | InnoInventive",
    description:
      "Describe a repetitive business workflow and experience a live, interactive in-browser automation blueprint and simulation with synthetic sample data.",
    path: "/automation-studio",
    ogType: "website",
    pageType: "WebPage",
    breadcrumbName: "Automation Studio",
    robots: "index, follow",
  },
  projects: {
    outputFile: "projects.html",
    title: "Web, App & AI Automation Projects | InnoInventive",
    description:
      "Browse InnoInventive projects across custom web applications, mobile apps, UI/UX design, AI automation, e-commerce platforms, and API integrations.",
    path: "/projects",
    ogType: "website",
    pageType: "CollectionPage",
    breadcrumbName: "Projects",
    robots: "index, follow",
  },
  contact: {
    outputFile: "contact.html",
    title: "Contact InnoInventive | Web, App & AI Automation Inquiries",
    description:
      "Email InnoInventive at hello@innoinventive.com or submit your project brief for custom websites, apps, APIs, or AI automation. Replies within 24 hours.",
    path: "/contact",
    ogType: "website",
    pageType: "ContactPage",
    breadcrumbName: "Contact",
    robots: "index, follow",
  },
  privacyPolicy: {
    outputFile: "privacy-policy.html",
    title: "Privacy Policy | InnoInventive",
    description:
      "Read the InnoInventive Privacy Policy to understand how website and project enquiry information may be collected, used, protected, and shared.",
    path: "/privacy-policy",
    ogType: "website",
    pageType: "WebPage",
    breadcrumbName: "Privacy Policy",
    robots: "index, follow",
  },
  terms: {
    outputFile: "terms-and-conditions.html",
    title: "Terms & Conditions | InnoInventive",
    description:
      "Review the Terms and Conditions governing use of the InnoInventive website, service enquiries, project proposals, and working arrangements.",
    path: "/terms-and-conditions",
    ogType: "website",
    pageType: "WebPage",
    breadcrumbName: "Terms & Conditions",
    robots: "index, follow",
  },
  notFound: {
    outputFile: "404.html",
    title: "404 — Page Not Found | InnoInventive",
    description:
      "The page you requested could not be found on InnoInventive. Return to the homepage or explore our web, app, and AI automation services.",
    path: "/404",
    ogType: "website",
    pageType: "WebPage",
    breadcrumbName: "Page Not Found",
    robots: "noindex, follow",
  },
  ...SERVICE_DETAIL_SEO,
};

export function getCanonicalUrl(path = "/") {
  const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
  return `${SITE_CONFIG.url}${normalizedPath}`;
}

export function buildStructuredData(seo) {
  const canonicalUrl = getCanonicalUrl(seo.path);
  const organizationId = `${SITE_CONFIG.url}/#organization`;
  const websiteId = `${SITE_CONFIG.url}/#website`;

  const graph = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: SITE_CONFIG.name,
      url: `${SITE_CONFIG.url}/`,
      logo: {
        "@type": "ImageObject",
        url: SITE_CONFIG.logoUrl,
      },
      email: SITE_CONFIG.email,
      description: SITE_CONFIG.description,
      sameAs: [SITE_CONFIG.linkedIn],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: SITE_CONFIG.email,
          url: `${SITE_CONFIG.url}/contact`,
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: SITE_CONFIG.name,
      url: `${SITE_CONFIG.url}/`,
      publisher: { "@id": organizationId },
      inLanguage: "en",
    },
    {
      "@type": seo.pageType || "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: seo.title,
      description: seo.description,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
      inLanguage: "en",
    },
  ];

  if (seo.path !== "/" && seo.robots !== "noindex, follow") {
    const breadcrumbItems = [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_CONFIG.url}/`,
      },
    ];

    if (seo.parentBreadcrumb) {
      breadcrumbItems.push({
        "@type": "ListItem",
        position: 2,
        name: seo.parentBreadcrumb.name,
        item: getCanonicalUrl(seo.parentBreadcrumb.path),
      });
    }

    breadcrumbItems.push({
      "@type": "ListItem",
      position: breadcrumbItems.length + 1,
      name: seo.breadcrumbName,
      item: canonicalUrl,
    });

    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    });
  }

  if (seo.serviceSchema) {
    graph.push({
      "@type": "Service",
      "@id": `${canonicalUrl}#service`,
      name: seo.serviceSchema.name,
      description: seo.serviceSchema.description,
      provider: { "@id": organizationId },
      url: canonicalUrl,
    });
  }

  if (seo.includeServicesSchema) {
    graph.push({
      "@type": "ItemList",
      "@id": `${canonicalUrl}#services-list`,
      name: "InnoInventive Services",
      itemListElement: VERIFIED_SERVICES.map((service, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Service",
          name: service.name,
          description: service.description,
          provider: { "@id": organizationId },
          url: service.url,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
