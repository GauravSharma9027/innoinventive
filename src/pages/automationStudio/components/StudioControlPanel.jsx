import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  FileJson,
  HelpCircle,
  Layers,
  Loader2,
  PanelLeftClose,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";

import { getNodeVisual } from "../config/nodeVisuals";
import {
  AUTOMATION_CATEGORIES,
  AUTOMATION_DATA_TYPES,
  GENERATION_STAGES,
  STUDIO_EXAMPLE_PROMPTS,
} from "../engine/workflowGenerator";
import StudioDataDisplay from "./StudioDataDisplay";

const SHORT_EXAMPLE_LABELS = {
  "website-leads": "Lead Triage",
  "support-triage": "Support Tickets",
  "spreadsheet-cleanup": "Spreadsheets",
  "email-workflow": "Email Routing",
  "business-process": "Approvals",
};

const StudioControlPanel = ({
  blueprint,
  formState,
  onChangeForm,
  onGenerate,
  isGenerating,
  activeStageIndex,
  aiNotice,
  simStatus,
  currentStepIndex,
  executionLogs,
  selectedNodeId,
  onSelectNode,
  activeTab,
  onChangeTab,
  onRunOrResume,
  onPause,
  onReset,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenTutorial,
  onDiscussAutomation,
  onClosePanel,
  highlightTarget,
}) => {
  const [showCustomize, setShowCustomize] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [outputView, setOutputView] = useState("data"); // data | code | json
  const [copiedKey, setCopiedKey] = useState(null);
  const scrollBodyRef = useRef(null);
  const ctaSectionRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [activeTab, selectedNodeId]);

  useEffect(() => {
    if (highlightTarget === "cta") {
      ctaSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [highlightTarget]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyText = async (key, text) => {
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopiedKey(key);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard permission errors cleanly
    }
  };

  const workflowExportJson = useMemo(() => {
    if (!blueprint) return "{}";
    return JSON.stringify(
      {
        title: blueprint.title,
        category: blueprint.categoryLabel,
        simulatedOnly: true,
        generatedBy: blueprint.generationSource || "local-template",
        aiModel: blueprint.aiModel || undefined,
        trigger: blueprint.triggerSummary,
        sampleInput: blueprint.sampleInput,
        steps: (blueprint.nodes || []).map((n, idx) => ({
          step: idx + 1,
          id: n.id,
          type: n.type,
          label: n.label,
          purpose: n.purpose,
          rules: n.rules,
          inputPreview: n.inputPreview,
          outputPreview: n.outputPreview,
        })),
        connections: (blueprint.connections || []).map((e) => ({
          from: e.from,
          to: e.to,
          label: e.label,
        })),
        finalOutput: blueprint.finalOutput,
      },
      null,
      2,
    );
  }, [blueprint]);

  const nodes = blueprint?.nodes || [];
  const connections = blueprint?.connections || [];
  const selectedIndex = selectedNodeId
    ? nodes.findIndex((n) => n.id === selectedNodeId)
    : -1;
  const selectedNode = selectedIndex >= 0 ? nodes[selectedIndex] : nodes[0] || null;
  const resolvedIndex = selectedIndex >= 0 ? selectedIndex : selectedNode ? 0 : -1;

  const prevNode = resolvedIndex > 0 ? nodes[resolvedIndex - 1] : null;
  const outgoingEdge = selectedNode
    ? connections.find((edge) => edge.from === selectedNode.id)
    : null;
  const nextNode = outgoingEdge ? nodes.find((n) => n.id === outgoingEdge.to) : null;

  const updateField = (field, nextValue) => {
    setValidationError("");
    onChangeForm({ ...formState, [field]: nextValue });
  };

  const toggleDataType = (typeId) => {
    const exists = formState.dataTypes.includes(typeId);
    const next = exists
      ? formState.dataTypes.filter((id) => id !== typeId)
      : [...formState.dataTypes, typeId];
    updateField("dataTypes", next);
  };

  const applyPreset = (preset) => {
    setValidationError("");
    const nextState = {
      prompt: preset.prompt,
      category: preset.category,
      dataTypes: [...preset.dataTypes],
      sourceInput: preset.sourceInput,
      processingGoal: preset.processingGoal,
      desiredOutput: preset.desiredOutput,
    };
    onChangeForm(nextState);
    onGenerate(nextState);
  };

  const handleSubmit = (event) => {
    event?.preventDefault();
    const hasPrompt = formState.prompt.trim().length >= 6;
    const hasCategory = Boolean(formState.category);
    if (!hasPrompt && !hasCategory) {
      setValidationError("Type a short task description or pick one of the quick examples above.");
      return;
    }
    setValidationError("");
    onGenerate(formState);
  };

  const tabs = [
    { id: "build", label: "Build" },
    { id: "steps", label: `Steps (${nodes.length})` },
    { id: "details", label: "Details" },
    { id: "output", label: "Output" },
  ];

  const runLabel =
    simStatus === "running"
      ? "Pause"
      : simStatus === "paused"
        ? "Resume"
        : simStatus === "completed"
          ? "Run Again"
          : "Run Demo";

  return (
    <aside
      data-left-control-panel="true"
      aria-label="Automation Studio Control Panel"
      className="flex h-full w-full flex-col border-r border-cyan-300/[0.14] bg-[#041229]/98 text-white"
    >
      {/* 1. Single Slim Action Bar (~44px — compact playback + Guide + Collapse) */}
      <div
        data-panel-topbar="true"
        className={`flex shrink-0 items-center justify-between gap-1.5 border-b border-white/[0.08] bg-[#030F23]/90 px-3 py-2 transition-all ${
          highlightTarget === "run" ? "ring-2 ring-inset ring-cyan-300/85" : ""
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={simStatus === "running" ? onPause : onRunOrResume}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-[12px] font-semibold transition-all ${
              simStatus === "running"
                ? "border-amber-300/45 bg-amber-400/18 text-amber-100 hover:bg-amber-400/28"
                : "border-cyan-200/35 bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] text-white shadow-[0_4px_14px_rgba(22,119,255,0.32)] hover:brightness-110"
            }`}
          >
            {simStatus === "running" ? <Pause size={12} /> : <Play size={12} />}
            <span>{runLabel}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={simStatus === "idle" && currentStepIndex === -1}
            aria-label="Reset simulation"
            title="Reset demo"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.04] text-blue-100/80 transition-colors hover:border-cyan-300/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw size={13} />
          </button>

          {(canUndo || canRedo) && (
            <div className="flex shrink-0 items-center rounded-lg border border-white/[0.08] bg-[#061838]/80 p-0.5">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                aria-label="Previous workflow"
                title="Previous workflow"
                className="flex h-6.5 w-6 cursor-pointer items-center justify-center rounded text-blue-100/75 hover:bg-white/[0.07] hover:text-white disabled:opacity-30"
              >
                <Undo2 size={12} />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                aria-label="Next workflow"
                title="Next workflow"
                className="flex h-6.5 w-6 cursor-pointer items-center justify-center rounded text-blue-100/75 hover:bg-white/[0.07] hover:text-white disabled:opacity-30"
              >
                <Redo2 size={12} />
              </button>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenTutorial}
            data-open-tutorial="true"
            title="Open Quick Tutorial"
            className="inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-cyan-300/25 bg-cyan-400/[0.07] px-2 text-[11px] font-medium text-cyan-100 transition-colors hover:border-cyan-300/50 hover:bg-cyan-400/15 hover:text-white"
          >
            <HelpCircle size={12} className="text-cyan-300" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Hide control panel"
            title="Collapse control panel to expand canvas"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.10] bg-white/[0.04] text-blue-100/75 transition-colors hover:border-cyan-300/40 hover:text-white"
          >
            <PanelLeftClose size={13} className="hidden lg:block" />
            <X size={13} className="lg:hidden" />
          </button>
        </div>
      </div>

      {/* 2. Slim Single-Line Tab Bar (~36px) */}
      <div
        role="tablist"
        aria-label="Control panel sections"
        className="grid shrink-0 grid-cols-4 gap-1 border-b border-white/[0.08] bg-[#030E22] px-3 py-1.5"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onChangeTab(tab.id)}
              className={`flex h-7 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border px-1.5 text-[11.5px] font-medium transition-all ${
                isSelected
                  ? "border-cyan-300/45 bg-cyan-400/15 text-white shadow-[0_0_12px_rgba(25,211,255,0.12)]"
                  : "border-transparent bg-transparent text-blue-100/62 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Expansive Single Continuous Scrollable Body (~84% of panel height!) */}
      <div
        ref={scrollBodyRef}
        data-panel-scroll-body="true"
        className="studio-scroll flex-1 overflow-y-auto px-3.5 py-3"
      >
        {/* TAB 1: BUILD / PICK EXAMPLE OR TYPE PROMPT */}
        {activeTab === "build" && (
          <div
            className={`space-y-3 rounded-xl transition-all ${
              highlightTarget === "prompt"
                ? "p-2 ring-2 ring-cyan-300/80 ring-offset-2 ring-offset-[#041229]"
                : ""
            }`}
          >
            {/* Quick Examples */}
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cyan-200/85">
                1. Try a Quick Example
              </p>
              <div
                data-quick-scenarios="true"
                className="mt-1.5 flex flex-wrap gap-1.5"
              >
                {STUDIO_EXAMPLE_PROMPTS.map((preset) => {
                  const isCurrent =
                    formState.category === preset.category &&
                    formState.prompt === preset.prompt;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      title={preset.label}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        isCurrent
                          ? "border-cyan-300/55 bg-cyan-400/18 text-white"
                          : "border-white/[0.09] bg-white/[0.03] text-blue-100/78 hover:border-cyan-300/40 hover:text-white"
                      }`}
                    >
                      {SHORT_EXAMPLE_LABELS[preset.id] || preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Plain-English Custom Requirement Form */}
            <form onSubmit={handleSubmit} data-prompt-command-bar="true" className="space-y-2">
              <label
                htmlFor="automation-requirement-prompt"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cyan-200/85"
              >
                2. Or Describe Your Own Task
              </label>

              <textarea
                id="automation-requirement-prompt"
                rows={3}
                maxLength={600}
                value={formState.prompt}
                onChange={(event) => updateField("prompt", event.target.value)}
                placeholder="Example: When a customer submits our website form, check their details, detect urgent leads, route to sales, and draft a quick reply..."
                className="w-full resize-none rounded-xl border border-white/[0.12] bg-[#030D20] px-3 py-2 text-[12px] leading-5 text-white placeholder:text-blue-100/38 focus:border-cyan-300/55 focus:outline-none"
              />

              {validationError && (
                <p className="rounded-lg border border-amber-300/30 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                  {validationError}
                </p>
              )}

              {isGenerating && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-2 rounded-lg border border-cyan-300/28 bg-cyan-400/10 px-2.5 py-1.5 text-[11px] text-cyan-100"
                >
                  <Loader2 size={12} className="shrink-0 animate-spin text-cyan-300" />
                  <span className="truncate">
                    {GENERATION_STAGES[activeStageIndex] || GENERATION_STAGES[0]}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-200/30 bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] px-3 text-[12px] font-semibold text-white shadow-[0_6px_16px_rgba(22,119,255,0.28)] transition-all hover:brightness-110 disabled:opacity-60"
              >
                {isGenerating ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Sparkles size={13} />
                )}
                <span>{isGenerating ? "AI Building Flow..." : "Generate AI Flow"}</span>
                {!isGenerating && <ArrowRight size={13} />}
              </button>

              {!isGenerating && blueprint?.generationSource === "gemini-ai" && (
                <div
                  data-ai-generated-badge="true"
                  className="flex items-center justify-between gap-2 rounded-lg border border-violet-300/25 bg-violet-500/12 px-2.5 py-1.5 text-[11px] text-violet-100"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Sparkles size={11} className="shrink-0 text-cyan-300" />
                    <span className="truncate">
                      Gemini AI created {nodes.length} custom steps
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[9.5px] text-cyan-200/80">
                    Dummy Mode
                  </span>
                </div>
              )}

              {!isGenerating && aiNotice && (
                <p
                  data-ai-fallback-notice="true"
                  className="rounded-lg border border-cyan-300/20 bg-cyan-400/[0.07] px-2.5 py-1.5 text-[10.5px] leading-4 text-cyan-100/80"
                >
                  {aiNotice}
                </p>
              )}
            </form>

            {/* Optional Advanced Customize Accordion (hidden by default for simplicity) */}
            <div className="rounded-xl border border-white/[0.08] bg-[#030E22]/75">
              <button
                type="button"
                aria-expanded={showCustomize}
                onClick={() => setShowCustomize((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-[11.5px] font-medium text-blue-100/80 transition-colors hover:text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal size={12} className="text-cyan-300" />
                  <span>Optional Settings</span>
                </span>
                <ChevronDown
                  size={13}
                  className={`text-cyan-300/80 transition-transform ${
                    showCustomize ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showCustomize && (
                <div className="space-y-3 border-t border-white/[0.07] px-3 pb-3 pt-2.5">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200/60">
                      Category
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {AUTOMATION_CATEGORIES.map((cat) => {
                        const active = formState.category === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => updateField("category", active ? "" : cat.id)}
                            className={`cursor-pointer rounded-lg border px-2 py-1 text-[11px] transition-colors ${
                              active
                                ? "border-cyan-300/50 bg-cyan-400/18 text-white"
                                : "border-white/[0.08] bg-white/[0.02] text-blue-100/70 hover:text-white"
                            }`}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200/60">
                      Sample Data Types
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {AUTOMATION_DATA_TYPES.map((type) => {
                        const selected = formState.dataTypes.includes(type.id);
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => toggleDataType(type.id)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] transition-colors ${
                              selected
                                ? "border-cyan-300/50 bg-cyan-400/16 text-white"
                                : "border-white/[0.08] bg-white/[0.02] text-blue-100/65 hover:text-white"
                            }`}
                          >
                            {selected && <Check size={10} className="text-cyan-300" />}
                            <span>{type.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: STEPS LIST */}
        {activeTab === "steps" && (
          <div className="space-y-1.5">
            <p className="pb-0.5 text-[11px] text-blue-100/60">
              Click any step to highlight it on the canvas and inspect its data.
            </p>
            {nodes.map((node, index) => {
              const visual = getNodeVisual(node.type);
              const isSelected = selectedNodeId === node.id;
              const isRunning = simStatus === "running" && currentStepIndex === index;
              const isDone =
                currentStepIndex > index ||
                (simStatus === "completed" && currentStepIndex >= index);

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onSelectNode(node.id, true)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                    isRunning
                      ? "border-cyan-300/60 bg-cyan-400/14 text-white"
                      : isSelected
                        ? "border-cyan-300/45 bg-cyan-400/10 text-white"
                        : "border-white/[0.07] bg-[#030E22]/75 text-blue-100/82 hover:border-cyan-300/35 hover:text-white"
                  }`}
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      isRunning
                        ? "animate-pulse bg-cyan-300"
                        : isDone
                          ? "bg-emerald-400"
                          : visual.dotClass
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-white">
                      {String(index + 1).padStart(2, "0")}. {node.label}
                    </span>
                    <span className="block truncate text-[11px] text-blue-100/58">
                      {node.purpose}
                    </span>
                  </div>
                  {isRunning ? (
                    <Loader2 size={13} className="shrink-0 animate-spin text-cyan-300" />
                  ) : isDone ? (
                    <CheckCircle2 size={13} className="shrink-0 text-emerald-300" />
                  ) : (
                    <ChevronRight size={13} className="shrink-0 text-blue-200/40" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 3: STEP DETAILS (PLAIN-ENGLISH BREAKDOWN — FULL CONTINUOUS SCROLL) */}
        {activeTab === "details" && selectedNode && (
          <div className="space-y-3">
            {/* Compact Prev / Next step navigator */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#030F23]/90 px-1.5 py-1">
              <button
                type="button"
                disabled={!prevNode}
                onClick={() => prevNode && onSelectNode(prevNode.id, false)}
                className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium text-blue-100/80 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={12} />
                <span>Prev</span>
              </button>
              <span className="font-mono text-[10.5px] font-semibold text-cyan-200">
                Step {resolvedIndex + 1} of {nodes.length}
              </span>
              <button
                type="button"
                disabled={!nextNode}
                onClick={() => nextNode && onSelectNode(nextNode.id, false)}
                className="inline-flex cursor-pointer items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium text-blue-100/80 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span>Next</span>
                <ChevronRight size={12} />
              </button>
            </div>

            {/* Selected Node Compact Summary Card */}
            {(() => {
              const visual = getNodeVisual(selectedNode.type);
              const NodeIcon = visual.icon;
              return (
                <div className="rounded-xl border border-cyan-300/22 bg-[#061836]/90 p-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${visual.iconRing}`}
                    >
                      <NodeIcon size={15} />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300/85">
                        {visual.label}
                      </span>
                      <h2 className="truncate text-[13.5px] font-semibold leading-snug text-white">
                        {selectedNode.label}
                      </h2>
                    </div>
                  </div>
                  <p className="mt-2 text-[11.5px] leading-5 text-blue-100/78">
                    {selectedNode.purpose}
                  </p>
                </div>
              );
            })()}

            <StudioDataDisplay
              title="1. Receives (Input)"
              data={selectedNode.inputPreview}
              maxHeightClass="max-h-none"
            />

            {selectedNode.rules?.length > 0 && (
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200/65">
                  2. What Happens Here
                </p>
                <ul className="mt-1.5 space-y-1 rounded-xl border border-white/[0.07] bg-[#030D20] p-2.5">
                  {selectedNode.rules.map((rule) => (
                    <li
                      key={rule}
                      className="flex items-start gap-2 text-[11.5px] leading-5 text-blue-100/80"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <StudioDataDisplay
              title="3. Produces (Output)"
              data={selectedNode.outputPreview}
              maxHeightClass="max-h-none"
            />

            {/* Step-level Dummy Automation Code Preview */}
            {selectedNode.codeSnippet && (
              <div data-step-code-preview="true">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200/65">
                    <Code2 size={11} className="text-cyan-300" />
                    <span>4. Simulated Step Code (Dummy)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText("step-code", selectedNode.codeSnippet)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/[0.09] bg-[#030D20] px-2 py-0.5 text-[10px] font-medium text-cyan-100/85 transition-colors hover:border-cyan-300/40 hover:text-white"
                  >
                    {copiedKey === "step-code" ? (
                      <>
                        <Check size={10} className="text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={10} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="studio-scroll overflow-x-auto rounded-xl border border-cyan-300/15 bg-[#020B1C] p-2.5 font-mono text-[10.5px] leading-5 text-cyan-100/88">
                  {selectedNode.codeSnippet}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SAMPLE OUTPUT, LIVE LOG & FULL WORKFLOW CODE / JSON */}
        {activeTab === "output" && (
          <div className="space-y-3">
            {/* Compact Output Mode Switcher */}
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#030D20] p-0.5">
              <button
                type="button"
                onClick={() => setOutputView("data")}
                className={`cursor-pointer rounded-md py-1 text-[11px] font-medium transition-colors ${
                  outputView === "data"
                    ? "bg-cyan-400/18 text-white"
                    : "text-blue-100/60 hover:text-white"
                }`}
              >
                Data & Log
              </button>
              <button
                type="button"
                data-output-tab-code="true"
                onClick={() => setOutputView("code")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition-colors ${
                  outputView === "code"
                    ? "bg-cyan-400/18 text-white"
                    : "text-blue-100/60 hover:text-white"
                }`}
              >
                <Code2 size={11} />
                <span>Flow Code</span>
              </button>
              <button
                type="button"
                data-output-tab-json="true"
                onClick={() => setOutputView("json")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-md py-1 text-[11px] font-medium transition-colors ${
                  outputView === "json"
                    ? "bg-cyan-400/18 text-white"
                    : "text-blue-100/60 hover:text-white"
                }`}
              >
                <FileJson size={11} />
                <span>Flow JSON</span>
              </button>
            </div>

            {outputView === "data" && (
              <div className="space-y-3.5">
                <StudioDataDisplay
                  title="Sample Input (Start)"
                  data={blueprint?.sampleInput}
                  maxHeightClass="max-h-none"
                />
                <StudioDataDisplay
                  title="Final Result (Output)"
                  data={blueprint?.finalOutput}
                  maxHeightClass="max-h-none"
                />

                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200/65">
                    Live Run Log ({executionLogs.length})
                  </p>
                  {executionLogs.length === 0 ? (
                    <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#030D20] p-2.5 text-[11.5px] text-blue-100/55">
                      <Layers size={13} className="shrink-0 text-cyan-300/70" />
                      <span>Press Run Demo above to see live step-by-step updates.</span>
                    </div>
                  ) : (
                    <div className="mt-1.5 space-y-1.5 rounded-xl border border-white/[0.07] bg-[#030D20] p-2.5">
                      {executionLogs.map((entry) => (
                        <div
                          key={entry.id}
                          className="border-b border-white/[0.05] pb-1.5 text-[11px] leading-4 last:border-b-0 last:pb-0"
                        >
                          <span className="font-semibold text-cyan-200">
                            Step {entry.step}: {entry.nodeLabel}
                          </span>
                          <p className="mt-0.5 text-blue-100/70">{entry.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {outputView === "code" && (
              <div data-full-workflow-code="true" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-200/80">
                    Full Pipeline ({nodes.length} steps · Dummy JS)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText("pipeline-code", blueprint?.workflowCode || "")}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-cyan-300/30 bg-cyan-400/10 px-2 py-0.5 text-[10.5px] font-medium text-cyan-100 transition-colors hover:bg-cyan-400/20 hover:text-white"
                  >
                    {copiedKey === "pipeline-code" ? (
                      <>
                        <Check size={11} className="text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={11} />
                        <span>Copy JS</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="studio-scroll overflow-x-auto rounded-xl border border-cyan-300/18 bg-[#020B1C] p-3 font-mono text-[10.5px] leading-5 text-cyan-100/88">
                  {blueprint?.workflowCode || "// No simulated code generated yet."}
                </pre>
              </div>
            )}

            {outputView === "json" && (
              <div data-full-workflow-json="true" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-200/80">
                    Workflow Blueprint JSON (Sandbox)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText("workflow-json", workflowExportJson)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md border border-cyan-300/30 bg-cyan-400/10 px-2 py-0.5 text-[10.5px] font-medium text-cyan-100 transition-colors hover:bg-cyan-400/20 hover:text-white"
                  >
                    {copiedKey === "workflow-json" ? (
                      <>
                        <Check size={11} className="text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={11} />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="studio-scroll overflow-x-auto rounded-xl border border-cyan-300/18 bg-[#020B1C] p-3 font-mono text-[10.5px] leading-5 text-cyan-100/88">
                  {workflowExportJson}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Natural Non-Static Bottom Section (scrolls cleanly with content — never blocks reading!) */}
        <div
          ref={ctaSectionRef}
          data-panel-cta="true"
          className={`mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/[0.09] bg-[#030E22]/90 px-3 py-2.5 transition-all ${
            highlightTarget === "cta" ? "ring-2 ring-cyan-300/85" : ""
          }`}
        >
          <div className="flex min-w-0 items-center gap-1.5 text-[10.5px] leading-tight text-blue-100/65">
            <ShieldCheck size={13} className="shrink-0 text-cyan-300" />
            <span className="truncate">Sample data only</span>
          </div>
          <button
            type="button"
            onClick={onDiscussAutomation}
            className="inline-flex h-7.5 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-cyan-300/35 bg-gradient-to-r from-[#113D82] to-[#282476] px-2.5 text-[11.5px] font-semibold text-white transition-all hover:border-cyan-200/60 hover:brightness-110"
          >
            <span>Build This for Me</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default StudioControlPanel;
