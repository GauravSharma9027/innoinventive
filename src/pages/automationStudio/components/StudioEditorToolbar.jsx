import {
  HelpCircle,
  ListChecks,
  PanelRight,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Undo2,
} from "lucide-react";

import HeroActionButton from "../../../components/UI/HeroActionButton";

const StudioEditorToolbar = ({
  blueprint,
  simStatus,
  currentStepIndex,
  leftOpen,
  rightOpen,
  onToggleLeft,
  onToggleRight,
  onRunOrResume,
  onPause,
  onReset,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenTutorial,
  highlightTarget,
}) => {
  const totalSteps = blueprint?.nodes?.length || 0;

  const statusMeta =
    simStatus === "running"
      ? {
          label: `Step ${Math.max(1, currentStepIndex + 1)} of ${totalSteps}`,
          dot: "animate-pulse bg-cyan-300 shadow-[0_0_8px_rgba(56,189,248,0.9)]",
          pill: "border-cyan-300/35 bg-cyan-400/12 text-cyan-100",
        }
      : simStatus === "paused"
        ? {
            label: `Paused · Step ${Math.max(1, currentStepIndex + 1)}/${totalSteps}`,
            dot: "bg-amber-300",
            pill: "border-amber-300/35 bg-amber-400/12 text-amber-100",
          }
        : simStatus === "completed"
          ? {
              label: `Done · ${totalSteps} Steps`,
              dot: "bg-emerald-400",
              pill: "border-emerald-300/35 bg-emerald-400/12 text-emerald-100",
            }
          : {
              label: `${totalSteps} Steps Ready`,
              dot: "bg-cyan-300/70",
              pill: "border-white/[0.10] bg-white/[0.04] text-blue-100/75",
            };

  return (
    <div
      data-editor-toolbar="true"
      className="relative z-30 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-300/[0.12] bg-[#041229]/98 px-3 py-2 backdrop-blur-xl sm:px-4"
    >
      {/* Left: Simple Workflow Title + Clear Progress Status */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-label="Toggle steps overview sidebar"
          aria-pressed={leftOpen}
          title="View workflow summary & step list"
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors ${
            leftOpen
              ? "border-cyan-300/45 bg-cyan-400/14 text-cyan-100"
              : "border-white/[0.10] bg-white/[0.04] text-blue-100/80 hover:border-cyan-300/35 hover:text-white"
          }`}
        >
          <ListChecks size={14} className="text-cyan-300" />
          <span className="hidden sm:inline">Steps</span>
        </button>

        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-[13.5px] font-semibold tracking-[-0.015em] text-white sm:text-[15px]">
            {blueprint?.title || "Automation Demo"}
          </h1>
          <span
            className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium md:inline-flex ${statusMeta.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
            {statusMeta.label}
          </span>
        </div>
      </div>

      {/* Right: Clean Human-First Controls */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {/* Undo/Redo only appear after user generates multiple flows */}
        {(canUndo || canRedo) && (
          <div className="hidden items-center rounded-lg border border-white/[0.08] bg-[#061838]/80 p-0.5 md:flex">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Previous workflow"
              title="Previous workflow"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Undo2 size={13} />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Next workflow"
              title="Next workflow"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Redo2 size={13} />
            </button>
          </div>
        )}

        {/* Quick Tutorial Trigger */}
        <button
          type="button"
          onClick={onOpenTutorial}
          data-open-tutorial="true"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-300/28 bg-cyan-400/[0.08] px-2.5 text-[12px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/55 hover:bg-cyan-400/16 hover:text-white"
        >
          <HelpCircle size={14} className="text-cyan-300" />
          <span className="hidden sm:inline">How to Use</span>
        </button>

        {/* Primary Action: Run Demo / Pause / Run Again */}
        <div
          className={`rounded-full transition-all ${
            highlightTarget === "run"
              ? "ring-2 ring-cyan-300 ring-offset-2 ring-offset-[#041229]"
              : ""
          }`}
        >
          {simStatus === "running" ? (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-300/45 bg-amber-400/18 px-4 text-[12.5px] font-semibold text-amber-100 transition-colors hover:bg-amber-400/28"
            >
              <Pause size={13} />
              <span>Pause</span>
            </button>
          ) : (
            <div className="origin-right scale-[0.88] sm:scale-95">
              <HeroActionButton
                label={
                  simStatus === "paused"
                    ? "Resume Demo"
                    : simStatus === "completed"
                      ? "Run Again"
                      : "Run Demo"
                }
                icon={Play}
                onClick={onRunOrResume}
                variant="primary"
              />
            </div>
          )}
        </div>

        {/* Reset only shown once simulation has run */}
        {(simStatus !== "idle" || currentStepIndex >= 0) && (
          <button
            type="button"
            onClick={onReset}
            title="Reset demo"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-white/[0.10] bg-white/[0.04] px-2.5 text-[12px] font-medium text-blue-100/80 transition-colors hover:border-white/25 hover:text-white"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}

        {/* Step Details Drawer Toggle */}
        <button
          type="button"
          onClick={onToggleRight}
          aria-label="Toggle step details panel"
          aria-pressed={rightOpen}
          title="Open or close Step Details panel"
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors ${
            rightOpen
              ? "border-cyan-300/45 bg-cyan-400/14 text-cyan-100"
              : "border-white/[0.10] bg-white/[0.04] text-blue-100/80 hover:border-cyan-300/35 hover:text-white"
          }`}
        >
          <span className="hidden sm:inline">Step Details</span>
          <PanelRight size={14} className="text-cyan-300" />
        </button>
      </div>
    </div>
  );
};

export default StudioEditorToolbar;
