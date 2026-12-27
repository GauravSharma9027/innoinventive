import { useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MousePointerClick,
  Play,
  Rocket,
  Sparkles,
  X,
} from "lucide-react";

import HeroActionButton from "../../../components/UI/HeroActionButton";
import PremiumIconBadge from "../../../components/UI/PremiumIconBadge";

const TUTORIAL_STEPS = [
  {
    id: "prompt",
    eyebrow: "Step 1 of 4 · Left Control Panel",
    title: "Pick an example or describe any task",
    description:
      "Everything is organized in the left panel. Click any quick example (like Lead Triage or Support Tickets) — or describe your own workflow in plain English and click Generate.",
    hint: "Your visual workflow on the right updates instantly whenever you switch examples.",
    icon: Sparkles,
  },
  {
    id: "run",
    eyebrow: "Step 2 of 4 · Live Simulation",
    title: "Click Run Demo to watch it flow",
    description:
      "Press Run Demo at the top of the left panel to watch sample data travel across the connected nodes in real time. No real emails or live accounts are ever touched.",
    hint: "You can pause or reset the simulation anytime with a single click.",
    icon: Play,
  },
  {
    id: "canvas",
    eyebrow: "Step 3 of 4 · Interactive Visual Flow",
    title: "Click any node card to inspect details",
    description:
      "Click any box on the big workflow canvas to automatically open its plain-English breakdown inside the left panel's Details tab — showing inputs, rules, and output.",
    hint: "Drag to pan, scroll or use + / − to zoom, or collapse the left panel for full-screen view.",
    icon: MousePointerClick,
  },
  {
    id: "cta",
    eyebrow: "Step 4 of 4 · Ready to Try",
    title: "Watch the demo now — or let us build it",
    description:
      "Run the live simulation right now to see this automation come alive, or click Build This for Me at the bottom of the left panel when you want InnoInventive to build it for real.",
    hint: "Reopen this quick guide anytime from the Guide button at the top-left.",
    icon: Rocket,
  },
];

const StudioQuickTutorial = ({
  isOpen,
  stepIndex,
  onStepChange,
  onClose,
  onStartDemo,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight") {
        onStepChange((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1));
      } else if (event.key === "ArrowLeft") {
        onStepChange((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, onStepChange]);

  if (!isOpen) return null;

  const current = TUTORIAL_STEPS[stepIndex] || TUTORIAL_STEPS[0];
  const Icon = current.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

  return (
    <div
      data-studio-tutorial="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-tutorial-title"
      className="fixed inset-0 z-[10020] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Subtle backdrop that still lets visitors glimpse the live workflow canvas behind */}
      <button
        type="button"
        aria-label="Close quick tutorial"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default border-0 bg-[#020817]/68 backdrop-blur-[3px]"
      />

      {/* Compact Premium 3D Glass Tutorial Card */}
      <div className="relative z-10 w-full max-w-[500px]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-[-8px] top-3 rounded-[24px] border border-blue-400/12 bg-[#020B20]/95 shadow-[0_28px_65px_rgba(0,0,0,0.65)]"
        />

        <div className="relative overflow-hidden rounded-[22px] border border-cyan-300/28 bg-[linear-gradient(150deg,rgba(12,44,94,0.97),rgba(4,18,42,0.99))] p-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_30px_80px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent"
          />

          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="shrink-0">
                <PremiumIconBadge icon={Icon} size="default" />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
                  {current.eyebrow}
                </p>
                <h2
                  id="studio-tutorial-title"
                  className="mt-0.5 text-[18px] font-semibold leading-snug tracking-[-0.02em] text-white sm:text-[20px]"
                >
                  {current.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Skip tutorial"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-blue-100/75 transition-colors hover:border-cyan-300/40 hover:text-white"
            >
              <X size={15} />
            </button>
          </div>

          {/* Plain-English Explanation */}
          <p className="mt-4 text-[13.5px] leading-6 text-blue-50/85">
            {current.description}
          </p>

          {/* Friendly Practical Tip */}
          <div className="mt-4 rounded-xl border border-cyan-300/18 bg-[#031026]/85 px-3.5 py-2.5 text-[12px] leading-5 text-cyan-100/85">
            {current.hint}
          </div>

          {/* Step Dots Progress */}
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <div className="flex items-center gap-1.5" aria-label="Tutorial progress">
              {TUTORIAL_STEPS.map((step, idx) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onStepChange(idx)}
                  aria-label={`Go to tutorial step ${idx + 1}`}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                    idx === stepIndex
                      ? "w-6 bg-cyan-300 shadow-[0_0_10px_rgba(25,211,255,0.75)]"
                      : idx < stepIndex
                        ? "w-2 bg-cyan-400/55 hover:bg-cyan-300/80"
                        : "w-2 bg-white/20 hover:bg-white/40"
                  }`}
                />
              ))}
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center gap-2">
              {!isFirst ? (
                <button
                  type="button"
                  onClick={() => onStepChange((prev) => Math.max(0, prev - 1))}
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-[12.5px] font-medium text-blue-100/85 transition-colors hover:border-cyan-300/40 hover:text-white"
                >
                  <ArrowLeft size={13} />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 cursor-pointer items-center rounded-full px-3 text-[12.5px] font-medium text-blue-100/60 transition-colors hover:text-white"
                >
                  Skip
                </button>
              )}

              {isLast ? (
                <div className="scale-95 origin-right">
                  <HeroActionButton
                    label="Start Demo Now"
                    icon={Play}
                    onClick={onStartDemo}
                    variant="primary"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onStepChange((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1))
                  }
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-cyan-200/30 bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] px-4 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_rgba(22,119,255,0.35)] transition-transform hover:-translate-y-0.5"
                >
                  <span>Next</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioQuickTutorial;
