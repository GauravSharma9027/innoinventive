import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  ChevronDown,
  Code2,
  Menu,
  Palette,
  Plug,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";

import Logo from "../../assets/Logo.png";
import LogoText from "../../assets/logoText.png";
import { SERVICES_DATA } from "../../pages/services/data/servicesData";
import HeroActionButton from "../UI/HeroActionButton";
import PremiumButton from "../UI/PremiumButton";
import PremiumIconBadge from "../UI/PremiumIconBadge";

const PrimaryNavItems = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Services", path: "/services", hasDropdown: true },
  { label: "Projects", path: "/projects" },
  { label: "Contact", path: "/contact" },
];

const ServiceIconMap = {
  "web-engineering": Code2,
  "mobile-app-development": Smartphone,
  "ai-automation": Bot,
  "api-integrations": Plug,
  "ecommerce-platforms": ShoppingBag,
  "ui-ux-product-design": Palette,
  "digital-marketing-growth": TrendingUp,
  "data-analytics": BarChart3,
};

const Header2 = () => {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);

  const servicesTriggerRef = useRef(null);
  const servicesMenuRef = useRef(null);
  const hoverCloseTimerRef = useRef(null);

  const isAutomationStudio = location.pathname.startsWith("/automation-studio");
  const isServicesActive = location.pathname.startsWith("/services");

  // Passive scroll listener for smooth docked -> floating glass bar transition.
  useEffect(() => {
    if (isAutomationStudio) {
      return undefined;
    }

    let rafId = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const next = window.scrollY > 24;
        setIsScrolled((prev) => (prev === next ? prev : next));
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isAutomationStudio]);

  // Close menus on Escape key or outside click.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsServicesOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (!(event.target instanceof Node)) return;
      const insideTrigger = servicesTriggerRef.current?.contains(event.target);
      const insideMenu = servicesMenuRef.current?.contains(event.target);
      if (!insideTrigger && !insideMenu) {
        setIsServicesOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      if (hoverCloseTimerRef.current) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  // Lock body scroll cleanly when mobile drawer is open.
  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const prevBody = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
    };
  }, [isMobileMenuOpen]);

  const closeAllMenus = () => {
    setIsServicesOpen(false);
    setIsMobileMenuOpen(false);
    setIsMobileServicesOpen(false);
  };

  const handleServicesMouseEnter = () => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setIsServicesOpen(true);
  };

  const handleServicesMouseLeave = () => {
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setIsServicesOpen(false);
    }, 160);
  };

  const floatingActive = isScrolled && !isAutomationStudio;

  return (
    <header
      data-header-variant="header-2"
      className={`fixed left-0 top-0 z-[9995] w-full transition-all duration-300 ${
        floatingActive ? "px-3 pt-2.5 sm:px-5 sm:pt-3" : "px-0 pt-0"
      }`}
    >
      <div
        className={`relative z-20 mx-auto flex items-center justify-between transition-all duration-300 ${
          floatingActive
            ? "h-[74px] max-w-[1340px] rounded-2xl border border-cyan-300/[0.2] bg-[#04122B]/88 px-4 shadow-[0_20px_55px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl sm:px-6"
            : "h-[96px] max-w-full border-b border-cyan-300/[0.09] bg-[#050B18]/88 px-4 backdrop-blur-xl sm:px-6 lg:px-8"
        }`}
      >
        {/* Subtle luminous top reflection when floating */}
        {floatingActive && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/65 to-transparent"
          />
        )}

        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4">
          {/* Brand Logo */}
          <NavLink
            to="/"
            onClick={closeAllMenus}
            className="group flex shrink-0 items-center space-x-0.5 transition-opacity hover:opacity-95"
            aria-label="InnoInventive Home"
          >
            <img
              src={Logo}
              alt="InnoInventive"
              className={`object-contain transition-all duration-300 ${
                floatingActive ? "w-11 sm:w-12" : "w-12 sm:w-14"
              }`}
            />
            <img
              src={LogoText}
              alt=""
              aria-hidden="true"
              className={`object-contain transition-all duration-300 ${
                floatingActive ? "w-28 sm:w-32 xl:w-36" : "w-32 sm:w-36 xl:w-40"
              }`}
            />
          </NavLink>

          {/* Center Desktop Premium 3D Glass Pill Section */}
          <div className="relative hidden lg:block">
            {/* 3D Rear Depth Layer */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[4px] bottom-[-4px] top-[4px] rounded-full border border-blue-400/15 bg-[#020B20]/95 shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
            />
            <nav
              aria-label="Primary navigation"
              className="relative flex items-center gap-1 overflow-hidden rounded-full border border-cyan-300/22 bg-[linear-gradient(145deg,rgba(13,44,92,0.94),rgba(5,20,46,0.97))] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_28px_rgba(2,15,45,0.45)] backdrop-blur-xl"
            >
              {/* Top Specular Glass Edge */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
              {PrimaryNavItems.map((item) => {
                if (item.hasDropdown) {
                  const active = isServicesActive || isServicesOpen;
                  return (
                    <div
                      key={item.path}
                      ref={servicesTriggerRef}
                      onMouseEnter={handleServicesMouseEnter}
                      onMouseLeave={handleServicesMouseLeave}
                      className="relative"
                    >
                      <button
                        type="button"
                        aria-expanded={isServicesOpen}
                        aria-haspopup="menu"
                        onClick={() => setIsServicesOpen((prev) => !prev)}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13.5px] font-semibold transition-all duration-200 xl:px-4 ${
                          active
                            ? "border-cyan-300/45 bg-gradient-to-br from-[#174C96] via-[#0E2F66] to-[#081D44] text-white shadow-[0_3px_0_#020B20,0_8px_18px_rgba(25,211,255,0.22),inset_0_1px_0_rgba(255,255,255,0.28)]"
                            : "border-transparent font-medium text-blue-100/82 hover:border-cyan-300/20 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                        <ChevronDown
                          size={14}
                          className={`relative z-10 text-cyan-300 transition-transform duration-200 ${
                            isServicesOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      `relative overflow-hidden whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13.5px] transition-all duration-200 xl:px-4 ${
                        isActive
                          ? "border-cyan-300/45 bg-gradient-to-br from-[#174C96] via-[#0E2F66] to-[#081D44] font-semibold text-white shadow-[0_3px_0_#020B20,0_8px_18px_rgba(25,211,255,0.22),inset_0_1px_0_rgba(255,255,255,0.28)]"
                          : "border-transparent font-medium text-blue-100/82 hover:border-cyan-300/20 hover:bg-white/[0.06] hover:text-white"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right Desktop Premium 3D Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <div onClick={closeAllMenus}>
              <HeroActionButton
                to="/automation-studio"
                label="Studio"
                icon={Sparkles}
                variant="secondary"
              />
            </div>

            <PremiumButton
              to="/contact"
              label="Get Started"
              icon={ArrowRight}
              className="px-5 py-2 xl:px-6"
            />
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-cyan-300/22 bg-[#071A38]/85 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-colors duration-200 hover:border-cyan-300/45 hover:text-cyan-200 lg:hidden"
          >
            {isMobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {/* Centered Wide Desktop Services Mega-Menu (3 Cards Per Row — 3x3 Premium Cards + PremiumIconBadge) */}
        {isServicesOpen && (
          <div
            ref={servicesMenuRef}
            onMouseEnter={handleServicesMouseEnter}
            onMouseLeave={handleServicesMouseLeave}
            className="absolute left-1/2 top-full z-50 hidden w-[min(1040px,calc(100vw-2rem))] -translate-x-1/2 pt-2.5 lg:block"
          >
            <div
              role="menu"
              aria-label="InnoInventive Services"
              className="relative overflow-hidden rounded-[20px] border border-cyan-300/[0.22] bg-[linear-gradient(155deg,rgba(7,27,62,0.97),rgba(3,15,36,0.99))] px-4 pb-4 pt-3 shadow-[0_30px_80px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl"
            >
              {/* Subtle top cyan highlight & ambient glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/75 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 left-1/2 h-32 w-[420px] -translate-x-1/2 rounded-full bg-cyan-400/[0.08] blur-3xl"
              />

              <div className="relative mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/90">
                  Solutions &amp; Engineering
                </span>
                <NavLink
                  to="/services"
                  onClick={closeAllMenus}
                  className="relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-cyan-300/30 bg-gradient-to-br from-[#133A76] via-[#0B244E] to-[#061633] px-3.5 py-1 text-[11.5px] font-semibold text-cyan-100 shadow-[0_3px_0_#020B20,0_8px_16px_rgba(2,15,45,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-200 hover:-translate-y-[1px] hover:border-cyan-300/55 hover:text-white"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  />
                  <span>View All Services</span>
                  <ArrowRight size={12} />
                </NavLink>
              </div>

              {/* 3-Column x 3-Row Premium 3D Service Cards (8 Services + Interactive Automation Studio) */}
              <div className="relative grid grid-cols-3 gap-2.5">
                {SERVICES_DATA.map((service) => {
                  const Icon = ServiceIconMap[service.slug] || Sparkles;
                  return (
                    <NavLink
                      key={service.slug}
                      to={service.path}
                      role="menuitem"
                      onClick={closeAllMenus}
                      className="group relative block h-full"
                    >
                      {({ isActive }) => (
                        <>
                          {/* 3D Rear Depth Layer */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-[3px] bottom-[-3px] top-[3px] rounded-[14px] border border-blue-400/12 bg-[#020B20]/95"
                          />
                          {/* Ambient Hover Glow */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-1 rounded-2xl bg-cyan-400/12 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-100"
                          />
                          {/* Premium Glass Card Surface */}
                          <div
                            className={`relative flex h-full items-start gap-3 overflow-hidden rounded-[14px] border bg-[linear-gradient(145deg,rgba(10,36,80,0.96),rgba(4,18,42,0.98))] px-3.5 py-2.5 shadow-[0_10px_24px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.1)] transition-all duration-300 group-hover:-translate-y-[2px] group-hover:border-cyan-300/45 group-hover:shadow-[0_16px_30px_rgba(0,0,0,0.42),0_0_24px_rgba(25,211,255,0.14)] ${
                              isActive
                                ? "border-cyan-300/50 shadow-[0_12px_26px_rgba(0,0,0,0.42),0_0_22px_rgba(25,211,255,0.18)]"
                                : "border-blue-300/18"
                            }`}
                          >
                            {/* Top Specular Edge */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                            />
                            {/* Hover Light Sheen */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -left-[40%] top-[-60%] h-[220%] w-[24%] rotate-[22deg] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100"
                            />

                            {/* Premium 3D Icon Badge */}
                            <div className="shrink-0 pt-0.5">
                              <PremiumIconBadge icon={Icon} size="default" />
                            </div>

                            {/* Text */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-1.5">
                                <span className="block text-[13px] font-semibold leading-snug tracking-tight text-white transition-colors group-hover:text-cyan-100">
                                  {service.title}
                                </span>
                                <ArrowUpRight
                                  size={13}
                                  className="mt-0.5 shrink-0 text-cyan-300/50 transition-all duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:text-cyan-300"
                                />
                              </div>
                              <span className="mt-0.5 line-clamp-2 text-[11px] leading-[1.35] text-blue-100/62">
                                {service.subtitle}
                              </span>
                            </div>
                          </div>
                        </>
                      )}
                    </NavLink>
                  );
                })}

                {/* 9th Slot: Interactive Automation Studio Spotlight Card (balances 3x3 grid cleanly) */}
                <NavLink
                  to="/automation-studio"
                  onClick={closeAllMenus}
                  className="group relative block h-full"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[3px] bottom-[-3px] top-[3px] rounded-[14px] border border-cyan-400/20 bg-[#020B20]/95"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-400/18 to-violet-500/18 opacity-60 blur-lg transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="relative flex h-full items-start gap-3 overflow-hidden rounded-[14px] border border-cyan-300/38 bg-[linear-gradient(135deg,rgba(14,52,110,0.97),rgba(8,28,68,0.98),rgba(32,30,96,0.96))] px-3.5 py-2.5 shadow-[0_12px_26px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-300 group-hover:-translate-y-[2px] group-hover:border-cyan-200/60 group-hover:shadow-[0_16px_32px_rgba(25,211,255,0.18)]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[40%] top-[-60%] h-[220%] w-[24%] rotate-[22deg] bg-gradient-to-r from-transparent via-white/[0.1] to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100"
                    />

                    <div className="shrink-0 pt-0.5">
                      <PremiumIconBadge icon={Sparkles} size="default" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="block bg-gradient-to-r from-white via-cyan-100 to-violet-200 bg-clip-text text-[13px] font-semibold leading-snug tracking-tight text-transparent">
                          Automation Studio
                        </span>
                        <ArrowUpRight
                          size={13}
                          className="mt-0.5 shrink-0 text-cyan-300 transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                        />
                      </div>
                      <span className="mt-0.5 line-clamp-2 text-[11px] leading-[1.35] text-cyan-100/75">
                        Generate &amp; simulate a custom workflow live in your browser.
                      </span>
                    </div>
                  </div>
                </NavLink>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Sheet */}
      {isMobileMenuOpen && (
        <div
          className={`fixed inset-x-0 bottom-0 z-10 lg:hidden ${
            floatingActive ? "top-[84px]" : "top-[96px]"
          }`}
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeAllMenus}
            className="absolute inset-0 h-full w-full cursor-default border-0 bg-[#020817]/75 backdrop-blur-sm"
          />

          <nav
            aria-label="Mobile navigation"
            className="studio-scroll relative mx-3 mt-3 max-h-[calc(100dvh-116px)] overflow-y-auto rounded-2xl border border-cyan-300/22 bg-[#04122B]/98 p-4 shadow-[0_28px_70px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
          >
            <div className="flex flex-col gap-1">
              {PrimaryNavItems.map((item) => {
                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.path}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.02]"
                    >
                      <button
                        type="button"
                        aria-expanded={isMobileServicesOpen}
                        onClick={() => setIsMobileServicesOpen((prev) => !prev)}
                        className="flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-[14px] font-medium text-white"
                      >
                        <span>Services</span>
                        <ChevronDown
                          size={15}
                          className={`text-cyan-300 transition-transform duration-200 ${
                            isMobileServicesOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isMobileServicesOpen && (
                        <div className="space-y-1 border-t border-white/[0.06] px-2.5 pb-2.5 pt-2">
                          <NavLink
                            to="/services"
                            onClick={closeAllMenus}
                            className="block rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-cyan-200 hover:bg-white/[0.05]"
                          >
                            All Services Overview →
                          </NavLink>
                          {SERVICES_DATA.map((service) => (
                            <NavLink
                              key={service.slug}
                              to={service.path}
                              onClick={closeAllMenus}
                              className={({ isActive }) =>
                                `block rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
                                  isActive
                                    ? "bg-cyan-400/15 font-medium text-white"
                                    : "text-blue-100/75 hover:bg-white/[0.05] hover:text-white"
                                }`
                              }
                            >
                              {service.title}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      `rounded-xl px-3.5 py-3 text-[14px] font-medium transition-colors ${
                        isActive
                          ? "border border-cyan-300/30 bg-cyan-400/14 text-white"
                          : "text-blue-100/82 hover:bg-white/[0.04] hover:text-white"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4">
              <NavLink
                to="/automation-studio"
                onClick={closeAllMenus}
                className="flex items-center justify-between gap-2 rounded-xl border border-cyan-300/28 bg-[#071D42] px-4 py-3 text-[13px] font-semibold text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles size={15} className="text-cyan-300" />
                  <span>Automation Studio</span>
                </span>
                <ArrowRight size={15} className="text-cyan-300" />
              </NavLink>

              <NavLink
                to="/contact"
                onClick={closeAllMenus}
                className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] px-5 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(22,119,255,0.3)]"
              >
                <span>Get Started</span>
                <ArrowRight size={16} />
              </NavLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header2;
