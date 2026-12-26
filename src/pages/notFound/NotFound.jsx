import { ArrowRight, Compass, Home, Layers, Mail, FolderKanban } from "lucide-react";
import { Link } from "react-router-dom";

import HeroActionButton from "../../components/UI/HeroActionButton";
import PremiumButton from "../../components/UI/PremiumButton";

const QuickLinks = [
    {
        label: "About Us",
        description: "Learn who we are and how we work.",
        to: "/about",
        icon: Compass,
    },
    {
        label: "Services",
        description: "Web, mobile apps, AI automation & SEO.",
        to: "/services",
        icon: Layers,
    },
    {
        label: "Projects",
        description: "Explore our recent builds and work.",
        to: "/projects",
        icon: FolderKanban,
    },
    {
        label: "Contact Us",
        description: "Start a conversation about your idea.",
        to: "/contact",
        icon: Mail,
    },
];

const NotFound = () => {
    return (
        <section className="relative flex h-[80vh] min-h-[540px] w-full items-center justify-center overflow-hidden bg-[#061633] px-4 py-4 text-white sm:px-6 lg:px-8">
            {/* Ambient background glow matching site theme */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/4 top-1/4 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.08] blur-[110px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1/4 right-1/4 h-[320px] w-[320px] translate-x-1/2 translate-y-1/2 rounded-full bg-violet-500/[0.08] blur-[120px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:64px_64px]"
            />

            <div className="relative z-10 mx-auto w-full max-w-[920px]">
                <div className="relative overflow-hidden rounded-[26px] border border-cyan-300/[0.15] bg-[linear-gradient(145deg,rgba(12,48,98,0.68),rgba(3,19,45,0.92))] p-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_35px_90px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-7 lg:p-9">
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent"
                    />

                    {/* Eyebrow badge */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-[#0A1F4A]/70 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-200 sm:text-[11px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_9px_rgba(25,211,255,0.85)]" />
                        Error 404
                    </div>

                    {/* Large decorative code + semantic H1 */}
                    <p
                        aria-hidden="true"
                        className="mt-3 select-none bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-[clamp(60px,11vh,112px)] font-bold leading-none tracking-[-0.06em] text-transparent drop-shadow-[0_12px_32px_rgba(22,119,255,0.22)]"
                    >
                        404
                    </p>

                    <h1 className="mt-2 text-[clamp(22px,2.8vw,34px)] font-semibold leading-[1.1] tracking-[-0.04em] text-white">
                        Page Not Found
                    </h1>

                    <p className="mx-auto mt-2.5 max-w-[500px] text-[13px] leading-6 text-blue-100/70 sm:text-[14px]">
                        The page you&apos;re looking for may have been moved, renamed, or doesn&apos;t exist. Use the links below to get back on track.
                    </p>

                    {/* Primary actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                        <PremiumButton
                            to="/"
                            label="Back to Home"
                            icon={Home}
                        />

                        <HeroActionButton
                            to="/services"
                            label="Explore Services"
                            icon={ArrowRight}
                            variant="secondary"
                        />
                    </div>

                    {/* Helpful navigation grid */}
                    <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/[0.08] pt-5 text-left sm:gap-3 lg:grid-cols-4">
                        {QuickLinks.map(({ label, description, to, icon: Icon }) => (
                            <Link
                                key={to}
                                to={to}
                                className="group flex flex-col gap-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/30 hover:bg-cyan-300/[0.05] sm:p-3.5"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-300/20 bg-[#0A2148] text-cyan-300">
                                        <Icon size={14} strokeWidth={1.8} />
                                    </span>
                                    <span className="text-[13px] font-semibold text-white transition-colors group-hover:text-cyan-200">
                                        {label}
                                    </span>
                                </div>
                                <p className="hidden text-[11px] leading-4 text-blue-100/55 sm:block">
                                    {description}
                                </p>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NotFound;
