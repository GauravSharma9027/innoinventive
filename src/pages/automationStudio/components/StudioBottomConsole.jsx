import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileOutput,
  Loader2,
  Sparkles,
} from "lucide-react";

import StudioDataDisplay from "./StudioDataDisplay";

const StudioBottomConsole = ({
  blueprint,
  simStatus,
  currentStepIndex,
  executionLogs,
  isExpanded,
  activeTab,
  panelHeight = 200,
  onStartResize,
  onResetHeight,
  onToggleExpand,
  onSelectTab,
  onSelectNode,
  onDiscussAutomation,
  highlightTarget,
}) => {
  const nodes = blueprint?.nodes || [];
  const currentNode =
    currentStepIndex >= 0 ? nodes[Math.min(currentStepIndex, nodes.length - 1)] : null;

  const tabs = [
    {
      id: "logs",
      label: executionLogs.length > 0 ? `Live Activity (${executionLogs.length})` : "Live Activity",
      icon: Activity,
    },
    { id: "output", label: "Sample Output", icon: FileOutput },
  ];

  const handleTabClick = (tabId) => {
    if (isExpanded && activeTab === tabId) {
      onToggleExpand();
      return;
    }
    onSelectTab(tabId);
    if (!isExpanded) {
      onToggleExpand();
    }
  };

  return (
    <section
      data-editor-bottom-console="true"
      aria-label="Live Activity and Sample Output"
      className="relative z-20 border-t border-cyan-300/[0.14] bg-[#041229]/98 text-white"
    >
      {/* Top Vertical Resize Handle when expanded */}
      {isExpanded && (
        <div
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize activity drawer height"
          aria-valuenow={panelHeight}
          tabIndex={0}
          onPointerDown={onStartResize}
          onDoubleClick={onResetHeight}
          title="Drag to resize panel (double-click to reset)"
          className="group absolute -top-[4px] inset-x-0 z-30 flex h-[9px] cursor-row-resize items-center justify-center"
        >
          <span className="h-[2px] w-full bg-transparent transition-colors group-hover:bg-cyan-400/50" />
          <span className="pointer-events-none absolute h-1 w-10 rounded-full bg-cyan-300/30 transition-colors group-hover:bg-cyan-300/85" />
        </div>
      )}

      {/* Clean Human-Friendly Bottom Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
        {/* Left: Friendly Plain-English Live Status */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11.5px] font-medium text-cyan-200 transition-colors hover:border-cyan-300/35 hover:text-white"
          >
            {simStatus === "running" ? (
              <Loader2 size={12} className="animate-spin text-cyan-300" />
            ) : simStatus === "completed" ? (
              <CheckCircle2 size={12} className="text-emerald-300" />
            ) : (
              <Sparkles size={12} className="text-cyan-300" />
            )}
            <span>{isExpanded ? "Hide Results" : "Results"}</span>
            {isExpanded ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          </button>

          <p className="hidden truncate text-[12px] text-blue-100/72 md:block">
            {simStatus === "running" && currentNode
              ? `Running Step ${currentStepIndex + 1} of ${nodes.length}: ${currentNode.label}`
              : simStatus === "completed"
                ? `Demo finished — all ${nodes.length} steps completed with sample data.`
                : simStatus === "paused" && currentNode
                  ? `Paused at Step ${currentStepIndex + 1}: ${currentNode.label}`
                  : 'Click "Run Demo" above to watch data move across the steps, or click any step card.'}
          </p>
        </div>

        {/* Right: 2 Simple View Tabs + Direct Build CTA */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div
            className="flex items-center gap-1"
            role="tablist"
            aria-label="Demo results views"
          >
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isSelected = isExpanded && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabClick(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                    isSelected
                      ? "border border-cyan-300/35 bg-cyan-400/16 text-white"
                      : "border border-transparent text-blue-100/70 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <TabIcon size={12} className="text-cyan-300/85" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onDiscussAutomation}
            className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-cyan-300/35 bg-gradient-to-r from-[#113D82] to-[#262572] px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-[0_6px_18px_rgba(22,119,255,0.22)] transition-all hover:border-cyan-200/60 hover:brightness-110 ${
              highlightTarget === "cta"
                ? "ring-2 ring-cyan-300 ring-offset-2 ring-offset-[#041229]"
                : ""
            }`}
          >
            <span>Build This for Me</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* Collapsible Resizable Results Drawer */}
      {isExpanded && (
        <div
          style={{ height: `${panelHeight}px` }}
          className="studio-scroll overflow-y-auto border-t border-white/[0.08] bg-[#030F23]/98 px-4 py-3"
        >
          {activeTab === "logs" && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {nodes.map((node, index) => {
                const logEntry = executionLogs.find((item) => item.step === index + 1);
                const isRunning = simStatus === "running" && currentStepIndex === index;
                const isDone =
                  currentStepIndex > index ||
                  (simStatus === "completed" && currentStepIndex >= index);

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectNode(node.id)}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                      isRunning
                        ? "border-cyan-300/60 bg-cyan-400/12"
                        : isDone
                          ? "border-emerald-300/25 bg-emerald-400/[0.06] hover:border-emerald-300/45"
                          : "border-white/[0.07] bg-[#04142E]/75 hover:border-cyan-300/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-200/80">
                        Step {index + 1}
                      </span>
                      {isRunning ? (
                        <Loader2 size={13} className="animate-spin text-cyan-300" />
                      ) : isDone ? (
                        <CheckCircle2 size={13} className="text-emerald-300" />
                      ) : (
                        <span className="text-[10px] text-blue-100/40">Waiting</span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[12.5px] font-semibold text-white">
                      {node.label}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-blue-100/68">
                      {logEntry ? logEntry.message : node.purpose}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === "output" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <StudioDataDisplay
                title="Sample Input (Synthetic)"
                data={blueprint?.sampleInput}
                defaultMode="readable"
                maxHeightClass="max-h-[145px]"
              />
              <StudioDataDisplay
                title="Expected Final Result (Synthetic)"
                data={blueprint?.finalOutput}
                defaultMode="readable"
                maxHeightClass="max-h-[145px]"
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default StudioBottomConsole;
