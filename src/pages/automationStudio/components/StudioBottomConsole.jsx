import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  Terminal,
} from "lucide-react";

import StudioDataDisplay from "./StudioDataDisplay";

const StudioBottomConsole = ({
  blueprint,
  simStatus,
  currentStepIndex,
  executionLogs,
  isExpanded,
  activeTab,
  panelHeight = 210,
  onStartResize,
  onResetHeight,
  onToggleExpand,
  onSelectTab,
  onSelectNode,
}) => {
  const nodes = blueprint?.nodes || [];
  const currentNode =
    currentStepIndex >= 0 ? nodes[Math.min(currentStepIndex, nodes.length - 1)] : null;
  const assumptions = blueprint?.assumptions || [];
  const issues = blueprint?.validation?.issues || [];

  const tabs = [
    { id: "logs", label: `Logs (${executionLogs.length})` },
    { id: "timeline", label: "Timeline" },
    { id: "input", label: "Sample Input" },
    { id: "output", label: "Final Output" },
    { id: "notes", label: `Notes (${assumptions.length + issues.length})` },
  ];

  const handleTabClick = (tabId) => {
    onSelectTab(tabId);
    if (!isExpanded) {
      onToggleExpand();
    }
  };

  return (
    <section
      data-editor-bottom-console="true"
      aria-label="Execution Panel"
      className="relative z-20 border-t border-cyan-300/[0.14] bg-[#041229]/98 text-white"
    >
      {/* Top Vertical Resize Handle when expanded */}
      {isExpanded && (
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize execution panel height"
          aria-valuenow={panelHeight}
          tabIndex={0}
          onPointerDown={onStartResize}
          onDoubleClick={onResetHeight}
          title="Drag to resize execution panel (double-click to reset)"
          className="group absolute -top-[4px] inset-x-0 z-30 flex h-[9px] cursor-row-resize items-center justify-center"
        >
          <span className="h-[2px] w-full bg-transparent transition-colors group-hover:bg-cyan-400/50" />
          <span className="pointer-events-none absolute h-1 w-10 rounded-full bg-cyan-300/30 transition-colors group-hover:bg-cyan-300/85" />
        </div>
      )}

      {/* Compact Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Terminal size={12} className="text-cyan-300" />
            <span>Execution</span>
            {isExpanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          </button>

          <span className="hidden truncate font-mono text-[10.5px] text-blue-100/65 md:inline">
            {simStatus === "running" && currentNode
              ? `Processing Step ${currentStepIndex + 1}/${nodes.length}: ${currentNode.label}`
              : simStatus === "completed"
                ? `Simulation complete — ${nodes.length} steps executed with synthetic data`
                : simStatus === "paused" && currentNode
                  ? `Paused at Step ${currentStepIndex + 1}/${nodes.length}: ${currentNode.label}`
                  : "Idle — click Run Demo to execute synthetic simulation"}
          </span>
        </div>

        {/* Tabs */}
        <div
          className="flex flex-wrap items-center gap-1"
          role="tablist"
          aria-label="Execution console views"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isExpanded && activeTab === tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isExpanded && activeTab === tab.id
                  ? "bg-cyan-400/18 text-white"
                  : "text-blue-100/60 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible Resizable Panel Content */}
      {isExpanded && (
        <div
          style={{ height: `${panelHeight}px` }}
          className="studio-scroll overflow-y-auto border-t border-white/[0.07] bg-[#030F23]/95 px-4 py-3"
        >
          {activeTab === "logs" && (
            <div className="studio-scroll h-full space-y-1.5 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#030D20] p-3 font-mono text-[11px]">
              {executionLogs.length === 0 ? (
                <div className="flex items-center gap-2 text-blue-100/45">
                  <Terminal size={13} />
                  <span>Click &ldquo;Run Demo&rdquo; to inspect live simulated execution logs.</span>
                </div>
              ) : (
                executionLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.05] pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <span className="text-cyan-300">
                        [{String(entry.step).padStart(2, "0")}] {entry.nodeLabel}
                      </span>{" "}
                      <span className="text-blue-100/45">({entry.nodeType})</span>
                      <span className="text-blue-100/78"> — {entry.message}</span>
                    </div>
                    <span className="shrink-0 text-[10px] text-blue-100/40">
                      {entry.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "timeline" && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {nodes.map((node, index) => {
                const isRunning = simStatus === "running" && currentStepIndex === index;
                const isDone =
                  currentStepIndex > index ||
                  (simStatus === "completed" && currentStepIndex >= index);

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectNode(node.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isRunning
                        ? "border-cyan-300/50 bg-cyan-400/12 text-white"
                        : isDone
                          ? "border-emerald-300/30 bg-emerald-400/[0.07] text-emerald-100"
                          : "border-white/[0.07] bg-[#04142E]/85 text-blue-100/65 hover:border-cyan-300/30 hover:text-white"
                    }`}
                  >
                    <span className="truncate text-[11.5px] font-medium">
                      {String(index + 1).padStart(2, "0")}. {node.label}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase">
                      {isRunning ? (
                        <Loader2 size={12} className="animate-spin text-cyan-300" />
                      ) : isDone ? (
                        <CheckCircle2 size={12} className="text-emerald-300" />
                      ) : (
                        "Queued"
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === "input" && (
            <StudioDataDisplay
              title="Synthetic Input Record"
              data={blueprint?.sampleInput}
              maxHeightClass="max-h-[155px]"
            />
          )}

          {activeTab === "output" && (
            <StudioDataDisplay
              title="Final Simulated Output"
              data={blueprint?.finalOutput}
              maxHeightClass="max-h-[155px]"
            />
          )}

          {activeTab === "notes" && (
            <div className="space-y-2 text-[12px]">
              <div className="flex items-center gap-2 text-cyan-200/90">
                <Info size={14} className="shrink-0 text-cyan-300" />
                <span>
                  Simulation Mode — Synthetic Data Only. No live integrations or external actions.
                </span>
              </div>
              {assumptions.length > 0 ? (
                <ul className="space-y-1 text-blue-100/72">
                  {assumptions.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-blue-100/60">
                  Workflow validated cleanly with {nodes.length} approved node types and zero configuration warnings.
                </p>
              )}
              {issues.length > 0 && (
                <ul className="space-y-1 text-amber-200">
                  {issues.map((issue) => (
                    <li key={issue}>• {issue}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default StudioBottomConsole;
