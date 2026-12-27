import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Layers,
  Loader2,
  X,
} from "lucide-react";

import { getNodeVisual } from "../config/nodeVisuals";
import StudioDataDisplay from "./StudioDataDisplay";

const StudioRightInspector = ({
  blueprint,
  selectedNodeId,
  simStatus,
  currentStepIndex,
  onSelectNode,
  onCloseMobile,
}) => {
  if (!blueprint) return null;

  const nodes = blueprint.nodes || [];
  const connections = blueprint.connections || [];
  const selectedIndex = selectedNodeId
    ? nodes.findIndex((n) => n.id === selectedNodeId)
    : -1;
  const selectedNode = selectedIndex >= 0 ? nodes[selectedIndex] : null;

  const prevNode = selectedIndex > 0 ? nodes[selectedIndex - 1] : null;
  const outgoingEdge = selectedNode
    ? connections.find((edge) => edge.from === selectedNode.id)
    : null;
  const nextNode = outgoingEdge ? nodes.find((n) => n.id === outgoingEdge.to) : null;

  const nodeStatus =
    selectedIndex < 0
      ? "idle"
      : simStatus === "running" && currentStepIndex === selectedIndex
        ? "running"
        : currentStepIndex > selectedIndex ||
            (simStatus === "completed" && currentStepIndex >= selectedIndex)
          ? "completed"
          : simStatus === "paused" && currentStepIndex === selectedIndex
            ? "paused"
            : "idle";

  return (
    <aside
      data-node-inspector="true"
      aria-label="Node Inspector"
      className="flex h-full w-full flex-col border-l border-white/[0.08] bg-[#04122B]/96 text-white"
    >
      {/* Inspector Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3">
        <div className="min-w-0">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/85">
            {selectedNode
              ? `Step ${selectedIndex + 1} of ${nodes.length} · Details`
              : "Workflow Overview"}
          </span>
          <p className="mt-0.5 truncate text-[11px] text-blue-100/60">
            {selectedNode
              ? "What goes in, what runs & what comes out"
              : "Click any step card on the canvas"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {selectedNode && (
            <button
              type="button"
              onClick={() => onSelectNode(null)}
              className="cursor-pointer rounded-lg border border-white/[0.09] bg-white/[0.03] px-2 py-1 text-[10.5px] font-medium text-blue-100/75 transition-colors hover:border-cyan-300/35 hover:text-white"
            >
              Overview
            </button>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close step details"
            title="Close Step Details (maximize canvas)"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.04] text-blue-100/75 transition-colors hover:border-cyan-300/40 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="studio-scroll flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {selectedNode ? (
          <>
            {/* Guided Step Navigation Pill Bar */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#030F24]/90 p-1.5">
              <button
                type="button"
                disabled={!prevNode}
                onClick={() => prevNode && onSelectNode(prevNode.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-blue-100/80 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={13} />
                Prev Step
              </button>
              <span className="font-mono text-[10px] text-cyan-200/75">
                {selectedIndex + 1} / {nodes.length}
              </span>
              <button
                type="button"
                disabled={!nextNode}
                onClick={() => nextNode && onSelectNode(nextNode.id)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-cyan-200 transition-colors hover:bg-cyan-400/12 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next Step
                <ChevronRight size={13} />
              </button>
            </div>

            {/* Node Identity & Plain-English Summary */}
            {(() => {
              const visual = getNodeVisual(selectedNode.type);
              const NodeIcon = visual.icon;
              return (
                <div className="rounded-2xl border border-white/[0.08] bg-[#061838]/85 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${visual.iconRing}`}
                      >
                        <NodeIcon size={16} />
                      </div>
                      <div className="min-w-0">
                        <span
                          className={`inline-block rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] ${visual.badgeClass}`}
                        >
                          {visual.label}
                        </span>
                        <h2 className="mt-1 text-[15px] font-semibold leading-snug text-white">
                          {selectedNode.label}
                        </h2>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] ${
                        nodeStatus === "running"
                          ? "border-cyan-300/40 bg-cyan-400/15 text-cyan-200"
                          : nodeStatus === "completed"
                            ? "border-emerald-300/35 bg-emerald-400/15 text-emerald-200"
                            : nodeStatus === "paused"
                              ? "border-amber-300/35 bg-amber-400/15 text-amber-200"
                              : "border-white/[0.10] bg-white/[0.04] text-blue-100/60"
                      }`}
                    >
                      {nodeStatus === "running" ? (
                        <Loader2 size={10} className="animate-spin" />
                      ) : nodeStatus === "completed" ? (
                        <CheckCircle2 size={10} />
                      ) : null}
                      {nodeStatus}
                    </span>
                  </div>

                  <p className="mt-3 text-[12.5px] leading-5 text-blue-100/80">
                    {selectedNode.purpose}
                  </p>
                </div>
              );
            })()}

            {/* 1. Receives (Human-Readable + JSON Toggle) */}
            <StudioDataDisplay
              title="1. Receives (Input Data)"
              data={selectedNode.inputPreview}
              maxHeightClass="max-h-[195px]"
            />

            {/* 2. What Happens Here (Processing Rules) */}
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-blue-200/65">
                2. Processing &amp; Validation Rules
              </span>
              <ul className="mt-1.5 space-y-1.5">
                {(selectedNode.rules || []).map((rule) => (
                  <li
                    key={rule}
                    className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2 text-[12px] leading-5 text-blue-50/85"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Produces (Human-Readable + JSON Toggle) */}
            <StudioDataDisplay
              title="3. Produces (Synthetic Output)"
              data={selectedNode.outputPreview}
              maxHeightClass="max-h-[210px]"
            />

            {/* 4. What Happens Next */}
            <div className="rounded-xl border border-white/[0.07] bg-[#061838]/85 p-3">
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.15em] text-blue-200/60">
                4. Next Connected Step
              </span>
              {nextNode ? (
                <button
                  type="button"
                  onClick={() => onSelectNode(nextNode.id)}
                  className="mt-1.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-cyan-300/25 bg-cyan-400/[0.08] px-2.5 py-2 text-left text-[12px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/50 hover:text-white"
                >
                  <span className="truncate">
                    {outgoingEdge?.label} → {nextNode.label}
                  </span>
                  <ChevronRight size={14} className="shrink-0" />
                </button>
              ) : (
                <p className="mt-1.5 text-[12px] font-medium text-emerald-300/90">
                  Final step · Structured output ready in the sandbox
                </p>
              )}
            </div>
          </>
        ) : (
          /* Useful Workflow Overview when no node is selected */
          <>
            <div className="rounded-2xl border border-white/[0.08] bg-[#061838]/85 p-4">
              <div className="flex items-center gap-2 text-cyan-200">
                <Layers size={15} />
                <span className="text-[13.5px] font-semibold text-white">
                  {blueprint.title}
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-5 text-blue-100/75">
                {blueprint.requirementSummary}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl border border-white/[0.07] bg-[#051633]/85 p-3">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-cyan-300/80">
                  Trigger (How It Starts)
                </span>
                <p className="mt-1 text-[12px] leading-5 text-blue-50/88">
                  {blueprint.triggerSummary}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#051633]/85 p-3">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-cyan-300/80">
                  Decision Logic
                </span>
                <p className="mt-1 text-[12px] leading-5 text-blue-50/88">
                  {blueprint.decisionLogic}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-[#051633]/85 p-3">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-cyan-300/80">
                  Expected Output
                </span>
                <p className="mt-1 text-[12px] leading-5 text-blue-50/88">
                  {blueprint.outputSummary}
                </p>
              </div>
            </div>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-blue-200/60">
                Repetitive Tasks Simplified (Illustrative)
              </span>
              <ul className="mt-2 space-y-1.5">
                {blueprint.manualTasksSimplified.map((task) => (
                  <li
                    key={task}
                    className="flex items-start gap-2 text-[12px] leading-5 text-blue-100/78"
                  >
                    <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-cyan-300" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>

            {blueprint.assumptions?.length > 0 && (
              <div className="rounded-xl border border-amber-300/20 bg-amber-400/[0.05] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-amber-200">
                  <Info size={12} />
                  Simulation Assumptions
                </div>
                <ul className="mt-1.5 space-y-1 text-[11.5px] leading-5 text-blue-100/72">
                  {blueprint.assumptions.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};

export default StudioRightInspector;
