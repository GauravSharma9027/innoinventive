import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Workflow,
  Wrench,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

import CTASection from "../../components/commonSection/CTASection";
import { SkeletonImage } from "../../components/skeletons/SkeletonPrimitives";
import HeroActionButton from "../../components/UI/HeroActionButton";
import PremiumButton from "../../components/UI/PremiumButton";
import PremiumIconBadge from "../../components/UI/PremiumIconBadge";
import { SERVICES_DATA } from "./data/servicesData";

const CapabilityIcons = [Cpu, Layers, Zap, Sparkles, ShieldCheck, Wrench];

const RevealUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const ServiceFaqItem = ({ item, isOpen, onToggle, index }) => {
  const panelId = `service-faq-panel-${index}`;
  const buttonId = `service-faq-btn-${index}`;

  return (
    <div
      className={`relative overflow-hidden rounded-[20px] border transition-all duration-300 ${
        isOpen
          ? "border-cyan-300/35 bg-[linear-gradient(145deg,rgba(14,50,104,0.88),rgba(4,20,46,0.96))] shadow-[0_18px_45px_rgba(0,0,0,0.3),0_0_26px_rgba(25,211,255,0.08)]"
          : "border-white/[0.08] bg-[linear-gradient(145deg,rgba(10,36,74,0.68),rgba(4,17,38,0.88))] hover:border-cyan-300/22"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="font-mono text-[11px] font-semibold text-cyan-300/80">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[14px] font-semibold leading-snug text-white sm:text-[16px]">
            {item.question}
          </span>
        </div>

        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 ${
            isOpen
              ? "rotate-180 border-cyan-300/35 bg-cyan-300/[0.12] text-cyan-200"
              : "border-white/[0.08] bg-[#081D3D] text-blue-100/70"
          }`}
        >
          <ChevronDown size={16} />
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-all duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="border-t border-white/[0.06] px-5 pb-5 pt-4 text-[13px] leading-7 text-blue-100/72 sm:px-6 sm:pl-[3.75rem] sm:text-[14px]">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
};

const ServiceDetail = ({ service }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const titleWords = service.title.trim().split(" ");
  const accentWord = titleWords.length > 1 ? titleWords.pop() : "";
  const primaryTitle = titleWords.join(" ");

  const capabilityCards =
    service.capabilityDetails?.length > 0
      ? service.capabilityDetails
      : service.services.map((title) => ({ title, description: "", outcome: "" }));

  const relatedServices = (service.relatedSlugs || [])
    .map((slug) => SERVICES_DATA.find((item) => item.slug === slug))
    .filter(Boolean);

  return (
    <div className="bg-[#061633] text-white">
      {/* =================================================
          HERO SECTION
      ================================================= */}
      <section className="relative overflow-hidden border-b border-cyan-300/[0.08] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-0 h-[380px] w-[380px] rounded-full bg-cyan-400/[0.07] blur-[125px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 bottom-0 h-[380px] w-[380px] rounded-full bg-violet-500/[0.07] blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:68px_68px]"
        />

        <div className="relative z-10 mx-auto max-w-[1400px]">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-7 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/[0.07] bg-[#04142E]/70 px-4 py-1.5 text-[12px] text-blue-100/60 backdrop-blur-md"
          >
            <Link to="/" className="transition-colors hover:text-cyan-300">
              Home
            </Link>
            <span aria-hidden="true" className="text-blue-100/30">/</span>
            <Link to="/services" className="transition-colors hover:text-cyan-300">
              Services
            </Link>
            <span aria-hidden="true" className="text-blue-100/30">/</span>
            <span className="font-medium text-cyan-200">{service.title}</span>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={RevealUp}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-300/20 bg-[#0A1F4A]/70 px-3.5 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_9px_rgba(25,211,255,0.85)]" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
                  {service.eyebrow || service.title}
                </span>
              </div>

              <h1 className="mt-5 text-[clamp(42px,3.8vw,50px)] font-semibold leading-[1.01] tracking-[-0.045em] text-white">
                {accentWord ? (
                  <>
                    {primaryTitle}{" "}
                    <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                      {accentWord}
                    </span>
                  </>
                ) : (
                  service.title
                )}
              </h1>

              <p className="mt-4 max-w-[590px] text-[15px] font-medium leading-7 text-cyan-50/90 sm:text-[17px]">
                {service.subtitle}
              </p>

              <p className="mt-3.5 max-w-[590px] text-[12px] leading-7 text-blue-100/68 sm:text-[13px]">
                {service.overview || service.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <PremiumButton
                  to="/contact#contact-form"
                  label="Discuss Your Project"
                  icon={ArrowRight}
                />
                <HeroActionButton
                  to="/services"
                  label="All Services"
                  icon={ArrowLeft}
                  variant="secondary"
                />
              </div>
            </motion.div>

            {/* Layered 3D glass visual console matching InnoInventive style */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-[-12px] top-4 rounded-[30px] border border-blue-400/[0.08] bg-[#020B20]/90 shadow-[0_32px_60px_rgba(0,0,0,0.48)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[34px] bg-cyan-400/[0.04] blur-2xl"
              />

              <div className="relative overflow-hidden rounded-[26px] border border-cyan-300/[0.18] bg-[linear-gradient(145deg,rgba(12,48,98,0.85),rgba(3,19,45,0.96))] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_80px_rgba(0,0,0,0.4)] backdrop-blur-xl">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/75 to-transparent"
                />

                {/* Subtle console header bar */}
                <div className="mb-2 flex items-center justify-between px-2.5 py-1">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-cyan-300/70" />
                    <span className="h-2 w-2 rounded-full bg-blue-400/50" />
                    <span className="h-2 w-2 rounded-full bg-violet-400/50" />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-200/70">
                    {service.services.length} Core Modules
                  </span>
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] border border-white/[0.08]">
                  <SkeletonImage
                    src={service.image}
                    alt={service.imageAlt}
                    loading="eager"
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,22,51,0.08)_0%,rgba(6,22,51,0.28)_55%,rgba(6,22,51,0.86)_100%)]"
                  />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 sm:inset-x-5">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan-200/80">
                        InnoInventive Capability
                      </p>
                      <p className="mt-1 text-[16px] font-semibold text-white sm:text-[18px]">
                        {service.title}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-cyan-300/25 bg-[#061633]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(25,211,255,0.9)]" />
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =================================================
          CORE CAPABILITIES — FULLY EXPLAINED
      ================================================= */}
      <section className="relative overflow-hidden px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-6%] top-[20%] h-[340px] w-[340px] rounded-full bg-blue-500/[0.045] blur-[120px]"
        />

        <div className="relative z-10 mx-auto max-w-[1400px]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={RevealUp}
            transition={{ duration: 0.6 }}
            className="max-w-[680px]"
          >
            <div className="inline-flex items-center gap-2.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-200/75">
                Core Capabilities
              </span>
            </div>
            <h2 className="mt-4 text-[clamp(29px,2.5vw,38px)] font-semibold leading-[1.06] tracking-[-0.04em] text-white">
              What we build in{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                {service.title}
              </span>
            </h2>
            <p className="mt-3 text-[12px] leading-7 text-blue-100/62 sm:text-[13px]">
              Every module is scoped around practical business outcomes — clear architecture, maintainable code, and smooth day-to-day usability.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilityCards.map((cap, index) => {
              const Icon = CapabilityIcons[index % CapabilityIcons.length];
              return (
                <motion.div
                  key={cap.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: "some" }}
                  variants={RevealUp}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="relative h-full"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 bottom-[-6px] top-3 rounded-[22px] bg-[#020B20]/90 shadow-[0_18px_38px_rgba(0,0,0,0.34)]"
                  />

                  <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-cyan-300/[0.14] bg-[linear-gradient(145deg,rgba(13,43,88,0.94),rgba(4,20,45,0.98))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_42px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/32 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_24px_55px_rgba(0,0,0,0.34)]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-cyan-400/[0.08] blur-[48px] transition-opacity duration-300 group-hover:bg-cyan-400/[0.14]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-[16%] top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    />

                    <div className="relative flex items-start justify-between gap-4">
                      <div className="rounded-[15px] border border-white/[0.06] bg-[#081D3D]/80 p-1">
                        <PremiumIconBadge icon={Icon} size="default" />
                      </div>
                      <span className="rounded-full border border-cyan-300/[0.14] bg-[#061633]/80 px-2.5 py-1 font-mono text-[10px] text-cyan-200/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="relative mt-5 text-[15px] sm:text-[17px] font-semibold leading-snug tracking-[-0.02em] text-white">
                      {cap.title}
                    </h3>

                    {cap.description && (
                      <p className="relative mt-2.5 flex-1 text-[12px] sm:text-[13px] leading-6 text-blue-100/65">
                        {cap.description}
                      </p>
                    )}

                    {cap.outcome && (
                      <div className="relative mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-3.5 text-[12px] font-medium text-cyan-200/90">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(25,211,255,0.85)]" />
                        {cap.outcome}
                      </div>
                    )}
                  </article>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================
          WHO IT'S FOR & KEY DELIVERABLES
      ================================================= */}
      {(service.useCases?.length > 0 || service.deliverables?.length > 0) && (
        <section className="relative border-t border-cyan-300/[0.08] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[-6%] top-1/2 h-[320px] w-[320px] -translate-y-1/2 rounded-full bg-violet-500/[0.05] blur-[120px]"
          />

          <div className="relative z-10 mx-auto grid max-w-[1400px] gap-6 lg:grid-cols-2">
            {/* Ideal Use Cases */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: "some" }}
              variants={RevealUp}
              transition={{ duration: 0.55 }}
              className="relative overflow-hidden rounded-[24px] border border-cyan-300/[0.14] bg-[linear-gradient(145deg,rgba(12,42,86,0.88),rgba(4,19,43,0.96))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_22px_55px_rgba(0,0,0,0.28)] sm:p-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent"
              />
              <div className="flex items-center gap-3.5">
                <div className="rounded-[15px] border border-white/[0.06] bg-[#081D3D]/80 p-1">
                  <PremiumIconBadge icon={Target} size="default" />
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/70">
                    Best Fit
                  </span>
                  <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-white sm:text-[24px]">
                    Problems we solve
                  </h2>
                </div>
              </div>

              <ul className="mt-6 space-y-3.5">
                {service.useCases.map((useCase) => (
                  <li
                    key={useCase}
                    className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 text-[13px] leading-6 text-blue-100/78 sm:text-[14px]"
                  >
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-300/[0.08]">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(25,211,255,0.8)]" />
                    </span>
                    <span>{useCase}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Deliverables & Tech Focus */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: "some" }}
              variants={RevealUp}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-violet-300/[0.14] bg-[linear-gradient(145deg,rgba(14,38,84,0.88),rgba(8,16,44,0.96))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_22px_55px_rgba(0,0,0,0.28)] sm:p-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet-300/45 to-transparent"
              />
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="rounded-[15px] border border-white/[0.06] bg-[#081D3D]/80 p-1">
                    <PremiumIconBadge icon={Workflow} size="default" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-200/75">
                      What You Receive
                    </span>
                    <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-white sm:text-[24px]">
                      Typical deliverables
                    </h2>
                  </div>
                </div>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5 text-[13px] leading-5 text-blue-50/82"
                    >
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-cyan-300" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {service.techFocus?.length > 0 && (
                <div className="mt-7 border-t border-white/[0.08] pt-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-blue-200/55">
                    Technology &amp; Focus Areas
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {service.techFocus.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-cyan-300/[0.16] bg-[#071D3E]/85 px-3 py-1 text-[12px] font-medium text-cyan-100/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {/* =================================================
          HOW WE DELIVER — 4-STEP PROCESS
      ================================================= */}
      {service.process?.length > 0 && (
        <section className="relative border-t border-cyan-300/[0.08] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-[1400px]">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: "some" }}
              variants={RevealUp}
              transition={{ duration: 0.55 }}
              className="mx-auto max-w-[660px] text-center"
            >
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-200/75">
                How We Deliver
              </span>
              <h2 className="mt-3 text-[clamp(29px,2.5vw,38px)] font-semibold leading-[1.08] tracking-[-0.04em] text-white">
                A clear process from{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  idea to launch
                </span>
              </h2>
            </motion.div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {service.process.map((phase, index) => (
                <div key={phase.step} className="relative h-full">
                  <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: "some" }}
                    variants={RevealUp}
                    transition={{ duration: 0.5, delay: index * 0.06 }}
                    className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-cyan-300/[0.13] bg-[linear-gradient(145deg,rgba(12,43,88,0.88),rgba(4,19,43,0.96))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_rgba(0,0,0,0.24)]"
                  >
                    <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text font-mono text-[28px] font-bold leading-none text-transparent">
                      {phase.step}
                    </span>
                    <h3 className="mt-4 text-[15px] sm:text-[17px] font-semibold text-white">
                      {phase.title}
                    </h3>
                    <p className="mt-2.5 text-[12px] sm:text-[13px] leading-6 text-blue-100/65">
                      {phase.description}
                    </p>
                  </motion.div>

                  {index < service.process.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[-12px] top-1/2 z-20 hidden w-[24px] -translate-y-1/2 lg:block"
                    >
                      <div className="h-px w-full bg-gradient-to-r from-cyan-300/50 to-violet-400/50" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =================================================
          SERVICE FAQ ACCORDION
      ================================================= */}
      {service.faqs?.length > 0 && (
        <section className="relative border-t border-cyan-300/[0.08] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            <div>
              <div className="inline-flex items-center gap-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-200/75">
                  Questions, Answered
                </span>
              </div>
              <h2 className="mt-4 text-[clamp(29px,2.5vw,38px)] font-semibold leading-[1.08] tracking-[-0.04em] text-white">
                Common questions about{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  {service.title}
                </span>
              </h2>
              <p className="mt-3.5 max-w-[440px] text-[12px] sm:text-[13px] leading-7 text-blue-100/62">
                Have a specific requirement or existing setup? Reach out and we&apos;ll give you a clear, straightforward answer.
              </p>
              <div className="mt-6">
                <PremiumButton
                  to="/contact#contact-form"
                  label="Ask About Your Project"
                  icon={ArrowRight}
                />
              </div>
            </div>

            <div className="space-y-3.5">
              {service.faqs.map((faq, index) => (
                <ServiceFaqItem
                  key={faq.question}
                  item={faq}
                  index={index}
                  isOpen={openFaqIndex === index}
                  onToggle={() => setOpenFaqIndex(openFaqIndex === index ? -1 : index)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =================================================
          RELATED SERVICES
      ================================================= */}
      {relatedServices.length > 0 && (
        <section className="border-t border-cyan-300/[0.08] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-200/70">
                  Related Services
                </span>
                <h2 className="mt-3 text-[clamp(29px,2.5vw,38px)] font-semibold tracking-[-0.03em] text-white">
                  Explore complementary solutions
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cyan-300 transition-colors hover:text-white"
              >
                View Our Projects <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {relatedServices.map((item) => (
                <Link
                  key={item.slug}
                  to={item.path}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-cyan-300/[0.12] bg-[linear-gradient(145deg,rgba(12,43,88,0.82),rgba(4,19,43,0.95))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_rgba(0,0,0,0.24)] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/32 hover:shadow-[0_24px_55px_rgba(0,0,0,0.34)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-200/65">
                      {item.eyebrow || "Service"}
                    </span>
                    <h3 className="mt-2.5 text-[15px] sm:text-[17px] font-semibold text-white transition-colors group-hover:text-cyan-200">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[12px] sm:text-[13px] leading-6 text-blue-100/65">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-cyan-300">
                    Explore service
                    <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTASection />
    </div>
  );
};

export default ServiceDetail;
