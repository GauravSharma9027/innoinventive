import { useRef } from "react";
import { NavLink } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUp, Mail, Sparkles } from "lucide-react";

const LinkedInIcon = ({ size = 17, strokeWidth = 1.8, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

import FooterBrandLogo from "../../assets/Logo.png";
import FooterLogoText from "../../assets/logoText.png";
import SkylineCutout from "../../assets/footer/innoinventive-skyline.webp";
import PremiumIconBadge from "../UI/PremiumIconBadge";

const FooterColumns = [
  {
    title: "Services",
    links: [
      { label: "Web Engineering", to: "/services/web-engineering" },
      { label: "AI & Automation", to: "/services/ai-automation" },
      { label: "Mobile Applications", to: "/services/mobile-app-development" },
      { label: "API & Integrations", to: "/services/api-integrations" },
    ],
  },
  {
    title: "Explorations",
    links: [
      { label: "Automation Studio", to: "/automation-studio" },
      { label: "Featured Projects", to: "/projects" },
      { label: "UI/UX & Product Design", to: "/services/ui-ux-product-design" },
      { label: "Data & Analytics", to: "/services/data-analytics" },
    ],
  },
  {
    title: "Navigation",
    links: [
      { label: "Home", to: "/", end: true },
      { label: "About", to: "/about" },
      { label: "All Services", to: "/services", end: true },
      { label: "Contact", to: "/contact" },
    ],
  },
];

const Footer2 = () => {
  const skylineStageRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // Scroll-linked parallax anchored directly to the skyline stage itself:
  // 0.0 -> top of skyline enters bottom of viewport (letters hidden behind buildings)
  // 1.0 -> bottom of skyline reaches bottom of viewport (letters tower boldly above skyline)
  const { scrollYProgress } = useScroll({
    target: skylineStageRef,
    offset: ["start end", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 22,
    mass: 0.45,
  });

  const wordmarkY = useTransform(smoothProgress, [0, 1], ["115%", "0%"]);
  const wordmarkScale = useTransform(smoothProgress, [0, 1], [0.92, 1]);
  const wordmarkOpacity = useTransform(smoothProgress, [0, 0.2, 1], [0.02, 0.72, 1]);
  const glowOpacity = useTransform(smoothProgress, [0, 1], [0.16, 1]);
  const glowScale = useTransform(smoothProgress, [0, 1], [0.86, 1.06]);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      data-footer-variant="footer-2"
      className="relative w-full max-w-full overflow-x-clip bg-[#020814] text-white"
    >
      {/* Top luminous cyan-blue hairline */}
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-cyan-300/55 to-transparent"
      />

      {/* Subtle ambient atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-28 left-1/2 h-[260px] w-[720px] -translate-x-1/2 rounded-full bg-blue-500/[0.06] blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.022] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:56px_56px]" />
      </div>

      {/* =======================================================
          UPPER LUXURY EDITORIAL NAVIGATION SECTION
      ======================================================= */}
      <div className="relative z-20 mx-auto w-full max-w-[980px] px-6 pb-4 pt-12 sm:pt-14 lg:pb-6 lg:pt-14">
        {/* Centered Compact Brand Signature */}
        <div className="mb-8 flex flex-col items-center text-center sm:mb-9">
          <NavLink
            to="/"
            aria-label="InnoInventive Home"
            className="group inline-flex items-center gap-1.5 opacity-95 transition-opacity hover:opacity-100"
          >
            <img
              src={FooterBrandLogo}
              alt="InnoInventive"
              loading="lazy"
              decoding="async"
              className="h-9 w-9 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10"
            />
            <img
              src={FooterLogoText}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="h-auto w-32 object-contain sm:w-36"
            />
          </NavLink>
        </div>

        {/* 3 Spacious Centered Minimal Columns */}
        <div className="grid grid-cols-1 gap-10 text-center sm:grid-cols-3 sm:gap-8 lg:gap-14">
          {FooterColumns.map((column) => (
            <div key={column.title} className="min-w-0">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200/90">
                {column.title}
              </h3>

              <div
                aria-hidden="true"
                className="mx-auto mt-3 h-px w-full max-w-[185px] bg-gradient-to-r from-transparent via-cyan-300/35 to-transparent"
              />

              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.end}
                      className={({ isActive }) =>
                        `inline-block text-[13.5px] transition-all duration-200 hover:-translate-y-[1px] ${
                          isActive
                            ? "font-medium text-cyan-200 drop-shadow-[0_0_12px_rgba(25,211,255,0.45)]"
                            : "text-blue-100/62 hover:text-white"
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Centered Signature 3D PremiumIconBadge Dock */}
        <div className="mt-8 flex items-center justify-center gap-4 sm:mt-10 sm:gap-5">
          <a
            href="https://www.linkedin.com/company/innoinventive/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="InnoInventive on LinkedIn"
            title="LinkedIn"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
          >
            <PremiumIconBadge icon={LinkedInIcon} size="default" />
          </a>

          <a
            href="mailto:hello@innoinventive.com"
            aria-label="Email InnoInventive at hello@innoinventive.com"
            title="hello@innoinventive.com"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
          >
            <PremiumIconBadge icon={Mail} size="default" />
          </a>

          <NavLink
            to="/automation-studio"
            aria-label="Launch Automation Studio"
            title="Automation Studio"
            className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
          >
            <PremiumIconBadge icon={Sparkles} size="default" />
          </NavLink>

          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            title="Back to top"
            className="inline-flex cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
          >
            <PremiumIconBadge icon={ArrowUp} size="default" />
          </button>
        </div>
      </div>

      {/* =======================================================
          CINEMATIC SCROLL-RISING WORDMARK + CUSTOM ILLUSTRATED SKYLINE
      ======================================================= */}
      <div
        ref={skylineStageRef}
        data-footer-skyline="true"
        className="relative mx-auto mt-2 w-full max-w-[1680px] overflow-hidden select-none"
      >
        <div className="relative aspect-[1344/432] w-full">
          {/* LAYER 1 (BACK): Scroll-Reactive Midnight Aurora Horizon Glow */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={
              prefersReducedMotion
                ? {
                    opacity: 0.9,
                    background:
                      "radial-gradient(ellipse 72% 62% at 50% 74%, rgba(25,211,255,0.28) 0%, rgba(22,119,255,0.20) 38%, rgba(124,60,255,0.16) 62%, rgba(2,8,20,0) 86%)",
                  }
                : {
                    opacity: glowOpacity,
                    scale: glowScale,
                    background:
                      "radial-gradient(ellipse 72% 62% at 50% 74%, rgba(25,211,255,0.28) 0%, rgba(22,119,255,0.20) 38%, rgba(124,60,255,0.16) 62%, rgba(2,8,20,0) 86%)",
                  }
            }
          />

          {/* LAYER 2 (MIDDLE): Giant Undistorted Rising INNOINVENTIVE Display Wordmark */}
          <motion.div
            data-footer-wordmark="true"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 will-change-transform"
            style={
              prefersReducedMotion
                ? { y: "0%", scale: 1, opacity: 1 }
                : { y: wordmarkY, scale: wordmarkScale, opacity: wordmarkOpacity }
            }
          >
            <svg
              viewBox="0 0 1344 432"
              preserveAspectRatio="xMidYMax meet"
              className="block h-full w-full overflow-visible drop-shadow-[0_0_34px_rgba(25,211,255,0.3)]"
              role="presentation"
            >
              <defs>
                <linearGradient id="footer2HeroWordmark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="56%" stopColor="#E6F5FF" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.72" />
                </linearGradient>
              </defs>
              <text
                x="672"
                y="222"
                textAnchor="middle"
                fill="url(#footer2HeroWordmark)"
                style={{
                  fontFamily: "var(--font-heading), Poppins, Inter, sans-serif",
                  fontWeight: 800,
                  fontSize: "130px",
                  letterSpacing: "-0.025em",
                }}
              >
                INNOINVENTIVE
              </text>
            </svg>
          </motion.div>

          {/* LAYER 3 (FRONT): Transparent-Sky Illustrated Midnight Cityscape */}
          <img
            src={SkylineCutout}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none relative z-30 block h-full w-full object-contain object-bottom"
          />

          {/* Subtle bottom seam fade so the skyline merges seamlessly into the ground bar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-10 bg-gradient-to-t from-[#020712] via-[#020712]/70 to-transparent"
          />
        </div>
      </div>

      {/* =======================================================
          MINIMAL GROUND UTILITY BAR
      ======================================================= */}
      <div className="relative z-40 border-t border-white/[0.06] bg-[#020712]">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-3 px-5 pb-20 pt-4 text-center sm:flex-row sm:px-6 sm:pb-20 lg:px-8 lg:pb-5 lg:pr-[240px] min-[1860px]:pr-8">
          <p className="text-[11.5px] text-blue-100/50">
            © 2026 InnoInventive. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11.5px] text-blue-100/50">
            <a
              href="mailto:hello@innoinventive.com"
              className="transition-colors hover:text-cyan-200"
            >
              hello@innoinventive.com
            </a>
            <NavLink to="/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </NavLink>
            <NavLink to="/terms-and-conditions" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </NavLink>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer2;
