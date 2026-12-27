import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HelpCircle, PanelLeftOpen, Play, Pause, Sparkles } from "lucide-react";

import StudioCanvasStage from "./components/StudioCanvasStage";
import StudioControlPanel from "./components/StudioControlPanel";
import StudioQuickTutorial from "./components/StudioQuickTutorial";
import { getNodeVisual } from "./config/nodeVisuals";
import { requestAiAutomationBlueprint } from "./engine/aiWorkflowClient";
import {
  GENERATION_STAGES,
  STUDIO_EXAMPLE_PROMPTS,
  formatContactHandoffSummary,
  generateAutomationBlueprint,
} from "./engine/workflowGenerator";

const STEP_DURATION_MS = 740;

const DEFAULT_PANEL_WIDTH = 344;
const MIN_PANEL_WIDTH = 304;
const MAX_PANEL_WIDTH = 480;
const MIN_CANVAS_WIDTH = 400;

const DEFAULT_PRESET = STUDIO_EXAMPLE_PROMPTS[0];
const TUTORIAL_SEEN_KEY = "innoinventive_studio_tutorial_v1";
const TUTORIAL_HIGHLIGHTS = ["prompt", "run", "canvas", "cta"];

function buildInitialFormState() {
  return {
    prompt: DEFAULT_PRESET.prompt,
    category: DEFAULT_PRESET.category,
    dataTypes: [...DEFAULT_PRESET.dataTypes],
    sourceInput: DEFAULT_PRESET.sourceInput,
    processingGoal: DEFAULT_PRESET.processingGoal,
    desiredOutput: DEFAULT_PRESET.desiredOutput,
  };
}

function shouldAutoShowTutorial() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(TUTORIAL_SEEN_KEY) !== "seen";
  } catch {
    return false;
  }
}

function markTutorialSeen() {
  try {
    window.localStorage.setItem(TUTORIAL_SEEN_KEY, "seen");
  } catch {
    // Ignore storage restrictions in private browsing modes.
  }
}

function isDesktopDefaultOpen() {
  if (typeof window === "undefined") return true;
  return window.innerWidth >= 1024;
}

const AutomationStudio = () => {
  const navigate = useNavigate();

  const [formState, setFormState] = useState(buildInitialFormState);
  const [history, setHistory] = useState(() => [
    generateAutomationBlueprint(buildInitialFormState()),
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const blueprint = history[historyIndex] || history[0];

  const [selectedNodeId, setSelectedNodeId] = useState(
    () => history[0]?.nodes?.[0]?.id || null,
  );

  // Unified Left Control Panel state (open on desktop, slide-over on mobile, drag-resizable)
  const [panelOpen, setPanelOpen] = useState(() => isDesktopDefaultOpen());
  const [panelWidth, setPanelWidth] = useState(DEFAULT_PANEL_WIDTH);
  const [activeTab, setActiveTab] = useState("build"); // build | steps | details | output
  const [isResizingPanel, setIsResizingPanel] = useState(false);

  // Quick Tutorial state
  const [tutorialOpen, setTutorialOpen] = useState(() => shouldAutoShowTutorial());
  const [tutorialStep, setTutorialStep] = useState(0);

  // Generation transition state (Gemini AI with automatic safe fallback)
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [aiNotice, setAiNotice] = useState("");

  // Simulation engine state
  const [simStatus, setSimStatus] = useState("idle"); // idle | running | paused | completed
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [executionLogs, setExecutionLogs] = useState([]);

  const workspaceRowRef = useRef(null);
  const canvasApiRef = useRef(null);
  const simTimerRef = useRef(null);
  const genIntervalRef = useRef(null);
  const aiAbortRef = useRef(null);
  const dragCleanupRef = useRef(null);

  const clearSimTimer = useCallback(() => {
    if (simTimerRef.current) {
      window.clearTimeout(simTimerRef.current);
      simTimerRef.current = null;
    }
  }, []);

  const clearGenProgress = useCallback(() => {
    if (genIntervalRef.current) {
      window.clearInterval(genIntervalRef.current);
      genIntervalRef.current = null;
    }
  }, []);

  const abortPendingAi = useCallback(() => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
  }, []);

  const stopActiveResize = useCallback(() => {
    if (dragCleanupRef.current) {
      dragCleanupRef.current();
      dragCleanupRef.current = null;
    }
    setIsResizingPanel(false);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const handleBreakpoint = () => {
      setPanelOpen(mqDesktop.matches);
    };
    mqDesktop.addEventListener("change", handleBreakpoint);
    return () => mqDesktop.removeEventListener("change", handleBreakpoint);
  }, []);

  useEffect(() => {
    return () => {
      clearSimTimer();
      clearGenProgress();
      abortPendingAi();
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
        dragCleanupRef.current = null;
      }
    };
  }, [abortPendingAi, clearGenProgress, clearSimTimer]);

  const startPanelResize = (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();

    if (dragCleanupRef.current) {
      dragCleanupRef.current();
      dragCleanupRef.current = null;
    }

    const startX = event.clientX;
    const startSize = panelWidth;
    setIsResizingPanel(true);

    const handlePointerMove = (moveEvent) => {
      const totalRowWidth =
        workspaceRowRef.current?.getBoundingClientRect().width || window.innerWidth;
      const dx = moveEvent.clientX - startX;
      const maxAllowed = Math.min(
        MAX_PANEL_WIDTH,
        Math.max(MIN_PANEL_WIDTH, totalRowWidth - MIN_CANVAS_WIDTH),
      );
      setPanelWidth(Math.round(Math.min(maxAllowed, Math.max(MIN_PANEL_WIDTH, startSize + dx))));
    };

    const handlePointerUp = () => stopActiveResize();

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  };

  const handleSplitterKeyDown = (event) => {
    const step = 20;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setPanelWidth((w) => Math.min(MAX_PANEL_WIDTH, w + step));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setPanelWidth((w) => Math.max(MIN_PANEL_WIDTH, w - step));
    } else if (event.key === "Home") {
      event.preventDefault();
      setPanelWidth(DEFAULT_PANEL_WIDTH);
    }
  };

  const resetSimulationState = useCallback(
    (nextBlueprint) => {
      clearSimTimer();
      setSimStatus("idle");
      setCurrentStepIndex(-1);
      setExecutionLogs([]);
      setSelectedNodeId(nextBlueprint?.nodes?.[0]?.id || null);
    },
    [clearSimTimer],
  );

  // Step-by-step synthetic simulation loop
  useEffect(() => {
    if (simStatus !== "running") {
      clearSimTimer();
      return undefined;
    }

    const nodes = blueprint?.nodes || [];
    const nextIndex = currentStepIndex + 1;
    if (nextIndex >= nodes.length) {
      return undefined;
    }

    const delay = currentStepIndex === -1 ? 150 : STEP_DURATION_MS;
    simTimerRef.current = window.setTimeout(() => {
      const node = nodes[nextIndex];
      const visual = getNodeVisual(node.type);

      setCurrentStepIndex(nextIndex);
      setSelectedNodeId(node.id);
      setExecutionLogs((prev) => [
        ...prev,
        {
          id: `${node.id}-${nextIndex}-${Date.now()}`,
          step: nextIndex + 1,
          nodeLabel: node.label,
          nodeType: visual.label,
          message: node.logMessage,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
        },
      ]);

      if (nextIndex === nodes.length - 1) {
        setSimStatus("completed");
      }
    }, delay);

    return () => clearSimTimer();
  }, [blueprint?.nodes, clearSimTimer, currentStepIndex, simStatus]);

  const handleGenerateWorkflow = useCallback(
    async (inputState) => {
      abortPendingAi();
      clearGenProgress();
      clearSimTimer();

      const controller = new AbortController();
      aiAbortRef.current = controller;

      setIsGenerating(true);
      setActiveStageIndex(0);
      setAiNotice("");

      // Smoothly progress status labels while Gemini builds the custom multi-step workflow
      let stage = 0;
      genIntervalRef.current = window.setInterval(() => {
        stage = Math.min(GENERATION_STAGES.length - 1, stage + 1);
        setActiveStageIndex(stage);
      }, 680);

      try {
        const result = await requestAiAutomationBlueprint(inputState, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const nextBlueprint = result.blueprint;
        setHistory((prev) => {
          const sliced = prev.slice(0, historyIndex + 1);
          return [...sliced, nextBlueprint];
        });
        setHistoryIndex((idx) => idx + 1);
        setSimStatus("idle");
        setCurrentStepIndex(-1);
        setExecutionLogs([]);
        setSelectedNodeId(nextBlueprint.nodes?.[0]?.id || null);
        setAiNotice(result.notice || "");
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }
        const fallbackBlueprint = generateAutomationBlueprint(inputState);
        fallbackBlueprint.generationSource = "local-fallback";
        setHistory((prev) => {
          const sliced = prev.slice(0, historyIndex + 1);
          return [...sliced, fallbackBlueprint];
        });
        setHistoryIndex((idx) => idx + 1);
        setSimStatus("idle");
        setCurrentStepIndex(-1);
        setExecutionLogs([]);
        setSelectedNodeId(fallbackBlueprint.nodes?.[0]?.id || null);
        setAiNotice("Live AI was unavailable — showing smart local simulation.");
      } finally {
        if (aiAbortRef.current === controller) {
          aiAbortRef.current = null;
          clearGenProgress();
          setIsGenerating(false);
          setActiveStageIndex(0);
        }
      }
    },
    [abortPendingAi, clearGenProgress, clearSimTimer, historyIndex],
  );

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setHistoryIndex(prevIdx);
    resetSimulationState(history[prevIdx]);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    resetSimulationState(history[nextIdx]);
  };

  const handleRunOrResume = () => {
    if (simStatus === "completed") {
      setCurrentStepIndex(-1);
      setExecutionLogs([]);
      setSimStatus("running");
      return;
    }
    if (simStatus === "idle") {
      setExecutionLogs([]);
    }
    setSimStatus("running");
  };

  const handlePause = () => {
    clearSimTimer();
    setSimStatus("paused");
  };

  const handleReset = () => {
    resetSimulationState(blueprint);
  };

  const handleCloseTutorial = useCallback(() => {
    markTutorialSeen();
    setTutorialOpen(false);
  }, []);

  const handleOpenTutorial = () => {
    setTutorialStep(0);
    setTutorialOpen(true);
  };

  const handleStartDemoFromTutorial = () => {
    markTutorialSeen();
    setTutorialOpen(false);
    handleRunOrResume();
  };

  // Clicking any node on the canvas opens its Details right inside the unified Left Control Panel!
  const handleSelectNodeFromCanvas = (nodeId) => {
    setSelectedNodeId(nodeId);
    if (nodeId) {
      setActiveTab("details");
      setPanelOpen(true);
    }
  };

  const handleSelectNodeFromPanel = (nodeId, switchToDetails = false) => {
    setSelectedNodeId(nodeId);
    if (nodeId) {
      canvasApiRef.current?.focusNode(nodeId);
      if (switchToDetails) {
        setActiveTab("details");
      }
    }
  };

  const handleDiscussAutomation = () => {
    navigate("/contact#contact-form", {
      state: {
        automationBrief: {
          subject: "AI / Automation",
          message: formatContactHandoffSummary(blueprint),
        },
      },
    });
  };

  const activeHighlight = tutorialOpen
    ? TUTORIAL_HIGHLIGHTS[tutorialStep] || null
    : null;

  const totalSteps = blueprint?.nodes?.length || 0;
  const statusDotClass =
    simStatus === "running"
      ? "animate-pulse bg-cyan-300 shadow-[0_0_8px_rgba(56,189,248,0.9)]"
      : simStatus === "completed"
        ? "bg-emerald-400"
        : simStatus === "paused"
          ? "bg-amber-300"
          : "bg-cyan-300/70";

  return (
    <div
      data-simulator-shell="fixed"
      data-workflow-editor="unified-left-panel"
      data-domain={blueprint?.domain || ""}
      className={`relative flex min-h-[calc(100dvh-96px)] w-full flex-1 flex-col overflow-x-clip bg-[#030E22] text-white lg:h-full lg:min-h-0 lg:overflow-hidden ${
        isResizingPanel ? "select-none cursor-col-resize" : ""
      }`}
    >
      <h1 className="sr-only">InnoInventive Interactive Automation Studio</h1>
      {/* Clean 2-Column Workspace: Unified Left Control Panel + Full-Height Visual Node Canvas */}
      <div
        ref={workspaceRowRef}
        className="relative flex min-h-[calc(100dvh-96px)] flex-1 overflow-hidden lg:min-h-0"
      >
        {/* Mobile/Tablet Backdrop when Left Control Panel slides over */}
        {panelOpen && (
          <button
            type="button"
            aria-label="Close control panel"
            onClick={() => setPanelOpen(false)}
            className="absolute inset-0 z-30 cursor-default border-0 bg-[#020817]/70 backdrop-blur-[2px] lg:hidden"
          />
        )}

        {/* LEFT SIDE: Unified All-in-One Control Panel (Resizable on Desktop) */}
        {panelOpen && (
          <>
            <div
              data-left-sidebar-frame="true"
              style={{ "--panel-w": `${panelWidth}px` }}
              className="absolute inset-y-0 left-0 z-40 w-[min(90vw,350px)] shrink-0 shadow-2xl lg:static lg:z-auto lg:w-[var(--panel-w)] lg:shadow-none"
            >
              <StudioControlPanel
                blueprint={blueprint}
                formState={formState}
                onChangeForm={setFormState}
                onGenerate={handleGenerateWorkflow}
                isGenerating={isGenerating}
                activeStageIndex={activeStageIndex}
                aiNotice={aiNotice}
                simStatus={simStatus}
                currentStepIndex={currentStepIndex}
                executionLogs={executionLogs}
                selectedNodeId={selectedNodeId}
                onSelectNode={handleSelectNodeFromPanel}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                onRunOrResume={handleRunOrResume}
                onPause={handlePause}
                onReset={handleReset}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onOpenTutorial={handleOpenTutorial}
                onDiscussAutomation={handleDiscussAutomation}
                onClosePanel={() => setPanelOpen(false)}
                highlightTarget={activeHighlight}
              />
            </div>

            {/* Drag Handle: Adjust Left Control Panel Width */}
            <div
              role="separator"
              data-resize-handle="left"
              aria-orientation="vertical"
              aria-label="Resize left control panel"
              aria-valuemin={MIN_PANEL_WIDTH}
              aria-valuemax={MAX_PANEL_WIDTH}
              aria-valuenow={panelWidth}
              tabIndex={0}
              onPointerDown={startPanelResize}
              onDoubleClick={() => setPanelWidth(DEFAULT_PANEL_WIDTH)}
              onKeyDown={handleSplitterKeyDown}
              title="Drag to adjust control panel width (double-click to reset)"
              className="group relative z-20 hidden w-[7px] -mx-[3px] shrink-0 cursor-col-resize items-center justify-center focus:outline-none lg:flex"
            >
              <span
                className={`h-full w-[2px] transition-colors ${
                  isResizingPanel
                    ? "bg-cyan-300 shadow-[0_0_10px_rgba(56,189,248,0.85)]"
                    : "bg-transparent group-hover:bg-cyan-400/60 group-focus-visible:bg-cyan-300"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute flex flex-col gap-1 rounded-full border px-[2px] py-2 transition-opacity ${
                  isResizingPanel
                    ? "border-cyan-300/60 bg-[#08224A] opacity-100"
                    : "border-white/15 bg-[#061838]/90 opacity-50 group-hover:border-cyan-300/50 group-hover:opacity-100"
                }`}
              >
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
              </span>
            </div>
          </>
        )}

        {/* RIGHT SIDE: Full-Height Breathing Interactive Visual Node Canvas */}
        <StudioCanvasStage
          canvasApiRef={canvasApiRef}
          blueprint={blueprint}
          selectedNodeId={selectedNodeId}
          onSelectNode={handleSelectNodeFromCanvas}
          simStatus={simStatus}
          currentStepIndex={currentStepIndex}
          isResizingPanels={isResizingPanel}
          showQuickHint={simStatus === "idle" && !tutorialOpen}
          showSafetyPill={!panelOpen}
          highlightTarget={activeHighlight}
          topOverlay={
            <>
              {/* Show Controls trigger whenever panel is collapsed (or always on mobile) */}
              {!panelOpen && (
                <button
                  type="button"
                  onClick={() => setPanelOpen(true)}
                  aria-label="Open control panel"
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-300/32 bg-[#04142E]/94 px-3 text-[12px] font-semibold text-cyan-100 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-colors hover:border-cyan-300/60 hover:text-white"
                >
                  <PanelLeftOpen size={14} className="text-cyan-300" />
                  <span>Controls</span>
                </button>
              )}

              {/* Clean Floating Workflow Title & Live Status Pill */}
              <div
                data-workflow-source={blueprint?.generationSource || "local-template"}
                className="flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.10] bg-[#04142E]/90 px-3 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.42)] backdrop-blur-xl"
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass}`} />
                <span className="truncate text-[12.5px] font-semibold text-white">
                  {blueprint?.title || "Workflow Preview"}
                </span>
                {blueprint?.generationSource === "gemini-ai" && (
                  <span className="hidden shrink-0 items-center gap-1 rounded-md border border-violet-300/35 bg-violet-500/18 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-violet-200 sm:inline-flex">
                    <Sparkles size={10} className="text-cyan-300" />
                    <span>Gemini AI</span>
                  </span>
                )}
                <span className="hidden shrink-0 font-mono text-[10px] text-cyan-200/75 sm:inline">
                  · {simStatus === "running"
                    ? `Step ${Math.max(1, currentStepIndex + 1)}/${totalSteps}`
                    : simStatus === "completed"
                      ? "Done"
                      : `${totalSteps} steps`}
                </span>
              </div>

              {/* Quick Run/Pause & Guide shortcuts when Left Panel is collapsed */}
              {!panelOpen && (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={simStatus === "running" ? handlePause : handleRunOrResume}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-200/35 bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] px-3 text-[12px] font-semibold text-white shadow-[0_8px_20px_rgba(22,119,255,0.32)]"
                  >
                    {simStatus === "running" ? <Pause size={13} /> : <Play size={13} />}
                    <span className="hidden sm:inline">
                      {simStatus === "running" ? "Pause" : "Run Demo"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenTutorial}
                    aria-label="Open Quick Tutorial"
                    className="hidden h-9 cursor-pointer items-center gap-1 rounded-xl border border-cyan-300/25 bg-[#04142E]/92 px-2.5 text-[11.5px] font-medium text-cyan-100 backdrop-blur-xl hover:border-cyan-300/50 sm:inline-flex"
                  >
                    <HelpCircle size={13} className="text-cyan-300" />
                    <span>Guide</span>
                  </button>
                </div>
              )}
            </>
          }
        />
      </div>

      {/* Interactive 4-Step Quick Tutorial ("How to Use This Demo") */}
      <StudioQuickTutorial
        isOpen={tutorialOpen}
        stepIndex={tutorialStep}
        onStepChange={setTutorialStep}
        onClose={handleCloseTutorial}
        onStartDemo={handleStartDemoFromTutorial}
      />
    </div>
  );
};

export default AutomationStudio;
