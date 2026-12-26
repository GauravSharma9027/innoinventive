import { ArrowRight, CheckCircle2, Loader2, ShieldCheck, X } from "lucide-react";

import HeroActionButton from "../../../components/UI/HeroActionButton";
import { NODE_VISUALS, getNodeVisual } from "../config/nodeVisuals";

const LEGEND_TYPES = [
  "trigger",
  "validation",
  "classification",
  "decision",
  "transformation",
  "routing",
  "notification",
  "output",
];

const StudioLeftSidebar = ({
  blueprint,
  selectedNodeId,
  simStatus,
  currentStepIndex,
  onSelectStep,
  onDiscussAutomation,
  onCloseMobile,
}) => {
  if (!blueprint) return null;

  return (
    <aside
      data-editor-left-sidebar="true"
      aria-label="Workflow Information"
      className="flex h-full w-full flex-col border-r border-white/[0.08] bg-[#04122B]/96 text-white"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/85">
            Workflow Info
          </span>
          <p className="mt-0.5 text-[11px] text-blue-100/55">
            {blueprint.nodes.length} nodes · {blueprint.connections?.length || 0} connections
          </p>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close workflow info sidebar"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-blue-100/70 hover:text-white lg:hidden"
        >
          <X size={14} />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="studio-scroll flex-1 space-y-5 overflow-y-auto px-4 py-4">
        {/* Category & Requirement Summary */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
            {blueprint.categoryLabel}
          </span>
          <p className="mt-2.5 text-[12px] leading-5 text-blue-100/78">
            {blueprint.requirementSummary}
          </p>
        </div>

        {/* Data Types */}
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-blue-200/55">
            Data Types
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {blueprint.inputDataLabels.map((label) => (
              <span
                key={label}
                className="rounded-md border border-white/[0.08] bg-[#061838] px-2 py-0.5 text-[10.5px] text-blue-100/80"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive Workflow Steps Outline */}
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-blue-200/55">
            Workflow Steps
          </span>
          <ol className="mt-2 space-y-1.5">
            {blueprint.nodes.map((node, index) => {
              const visual = getNodeVisual(node.type);
              const isSelected = selectedNodeId === node.id;
              const isRunning = simStatus === "running" && currentStepIndex === index;
              const isDone =
                currentStepIndex > index ||
                (simStatus === "completed" && currentStepIndex >= index);

              return (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => onSelectStep(node.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? "border-cyan-300/45 bg-cyan-400/12 text-white"
                        : "border-white/[0.06] bg-[#051633]/75 text-blue-100/75 hover:border-cyan-300/25 hover:text-white"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${visual.dotClass}`} />
                      <span className="truncate text-[12px] font-medium">
                        {String(index + 1).padStart(2, "0")}. {node.label}
                      </span>
                    </div>
                    <span className="shrink-0">
                      {isRunning ? (
                        <Loader2 size={12} className="animate-spin text-cyan-300" />
                      ) : isDone ? (
                        <CheckCircle2 size={12} className="text-emerald-300" />
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Node Legend */}
        <div className="border-t border-white/[0.07] pt-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-blue-200/55">
            Node Legend
          </span>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {LEGEND_TYPES.map((type) => {
              const v = NODE_VISUALS[type];
              return (
                <div
                  key={type}
                  className="flex items-center gap-1.5 text-[10.5px] text-blue-100/65"
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${v.dotClass}`} />
                  <span className="truncate">{v.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Simulation Info */}
        <div className="rounded-xl border border-cyan-300/18 bg-[#061838]/90 p-3 text-[11px] leading-5 text-blue-100/70">
          <div className="flex items-center gap-1.5 font-semibold text-cyan-200">
            <ShieldCheck size={13} className="shrink-0 text-cyan-300" />
            <span>Safe Sandbox Mode</span>
          </div>
          <p className="mt-1">
            All nodes execute locally in your browser with synthetic sample records.
          </p>
        </div>
      </div>

      {/* Footer Conversion Action */}
      <div className="shrink-0 border-t border-white/[0.08] bg-[#030F24]/92 px-3.5 py-2.5">
        <p className="mb-2 text-[11px] leading-4 text-blue-100/65">
          Want InnoInventive to build this workflow for real?
        </p>
        <div className="flex justify-start">
          <HeroActionButton
            label="Discuss This Automation"
            icon={ArrowRight}
            onClick={onDiscussAutomation}
            variant="primary"
          />
        </div>
      </div>
    </aside>
  );
};

export default StudioLeftSidebar;
