import {
  Maximize2,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Undo2,
  ZoomIn,
  ZoomOut,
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
  onReplay,
  onReset,
  onZoomIn,
  onZoomOut,
  onFitView,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenPromptDrawer,
}) => {
  const totalSteps = blueprint?.nodes?.length || 0;

  const statusMeta =
    simStatus === "running"
      ? {
          label: `Running · Step ${Math.max(1, currentStepIndex + 1)}/${totalSteps}`,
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
              label: `Completed · ${totalSteps} Steps`,
              dot: "bg-emerald-400",
              pill: "border-emerald-300/35 bg-emerald-400/12 text-emerald-100",
            }
          : {
              label: "Ready",
              dot: "bg-blue-300/60",
              pill: "border-white/[0.10] bg-white/[0.04] text-blue-100/75",
            };

  return (
    <div
      data-editor-toolbar="true"
      className="relative z-30 flex flex-wrap items-center justify-between gap-2.5 border-b border-cyan-300/[0.12] bg-[#041229]/96 px-3 py-2 backdrop-blur-xl sm:px-4"
    >
      {/* Left Cluster: Sidebar Toggle + Studio Identity + Workflow Title + Status */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-label="Toggle workflow info sidebar"
          aria-pressed={leftOpen}
          title="Show/hide Workflow Info sidebar"
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-[11.5px] font-medium transition-colors ${
            leftOpen
              ? "border-cyan-300/40 bg-cyan-400/12 text-cyan-200"
              : "border-white/[0.10] bg-white/[0.04] text-blue-100/80 hover:border-cyan-300/35 hover:text-white"
          }`}
        >
          <PanelLeft size={14} />
          <span className="hidden sm:inline">Info</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="hidden shrink-0 items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/90 md:inline-flex">
              <Sparkles size={11} />
              Automation Studio
            </span>
            <span aria-hidden="true" className="hidden text-white/20 md:inline">
              /
            </span>
            <h1 className="truncate text-[13px] font-semibold tracking-[-0.015em] text-white sm:text-[14px]">
              {blueprint?.title || "Workflow Editor"}
            </h1>
            <span
              className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] sm:inline-flex ${statusMeta.pill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
              {statusMeta.label}
            </span>
          </div>
        </div>
      </div>

      {/* Right Cluster: Prompt Trigger + History + Viewport + Execution Controls + Inspector Toggle */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="hidden items-center gap-1.5 rounded-lg border border-cyan-300/18 bg-cyan-400/[0.06] px-2.5 py-1 font-mono text-[10px] text-cyan-200/85 2xl:inline-flex">
          <ShieldCheck size={12} className="text-cyan-300" />
          Simulation Mode
        </span>

        {/* History Undo / Redo */}
        <div className="hidden items-center rounded-lg border border-white/[0.08] bg-[#061838]/80 p-0.5 xl:flex">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Previous workflow"
            title="Undo workflow"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Undo2 size={13} />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Next workflow"
            title="Redo workflow"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Redo2 size={13} />
          </button>
        </div>

        {/* Quick Canvas Zoom & Fit Controls */}
        <div className="hidden items-center rounded-lg border border-white/[0.08] bg-[#061838]/80 p-0.5 lg:flex">
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Toolbar zoom out"
            title="Zoom out"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white"
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Toolbar zoom in"
            title="Zoom in"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white"
          >
            <ZoomIn size={13} />
          </button>
          <button
            type="button"
            onClick={onFitView}
            aria-label="Toolbar fit to screen"
            title="Fit workflow to screen"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-blue-100/75 transition-colors hover:bg-white/[0.07] hover:text-white"
          >
            <Maximize2 size={13} />
          </button>
        </div>

        {/* Compact Prompt Drawer Toggle on narrow screens */}
        <button
          type="button"
          onClick={onOpenPromptDrawer}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-300/25 bg-[#071D42] px-2.5 text-[11.5px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/50 hover:text-white md:hidden"
        >
          <Sparkles size={12} className="text-cyan-300" />
          Prompt
        </button>

        {/* Primary Execution Control using InnoInventive 3D HeroActionButton */}
        {simStatus === "running" ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-300/40 bg-amber-400/18 px-4 text-[12px] font-semibold text-amber-100 transition-colors hover:bg-amber-400/28"
          >
            <Pause size={13} />
            Pause Demo
          </button>
        ) : (
          <div className="scale-[0.9] origin-right sm:scale-95">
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

        <button
          type="button"
          onClick={onReplay}
          title="Replay simulation"
          className="hidden h-8 cursor-pointer items-center gap-1 rounded-lg border border-white/[0.10] bg-[#061838]/85 px-2.5 text-[11.5px] font-medium text-blue-100/80 transition-colors hover:border-cyan-300/35 hover:text-white sm:inline-flex"
        >
          <RotateCcw size={12} />
          Replay
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={simStatus === "idle" && currentStepIndex === -1}
          title="Reset workflow state"
          className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-white/[0.09] bg-white/[0.03] px-2.5 text-[11.5px] font-medium text-blue-100/75 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        >
          Reset
        </button>

        <button
          type="button"
          onClick={onToggleRight}
          aria-label="Toggle node inspector sidebar"
          aria-pressed={rightOpen}
          title="Show/hide Node Inspector sidebar"
          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2 text-[11.5px] font-medium transition-colors ${
            rightOpen
              ? "border-cyan-300/40 bg-cyan-400/12 text-cyan-200"
              : "border-white/[0.10] bg-white/[0.04] text-blue-100/80 hover:border-cyan-300/35 hover:text-white"
          }`}
        >
          <span className="hidden sm:inline">Inspector</span>
          <PanelRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default StudioEditorToolbar;
