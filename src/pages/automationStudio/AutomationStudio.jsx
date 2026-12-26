import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import StudioBottomConsole from "./components/StudioBottomConsole";
import StudioCanvasStage from "./components/StudioCanvasStage";
import StudioEditorToolbar from "./components/StudioEditorToolbar";
import StudioLeftSidebar from "./components/StudioLeftSidebar";
import StudioPromptBar from "./components/StudioPromptBar";
import StudioRightInspector from "./components/StudioRightInspector";
import { getNodeVisual } from "./config/nodeVisuals";
import {
  GENERATION_STAGES,
  STUDIO_EXAMPLE_PROMPTS,
  formatContactHandoffSummary,
  generateAutomationBlueprint,
} from "./engine/workflowGenerator";

const STEP_DURATION_MS = 740;

const DEFAULT_LEFT_WIDTH = 268;
const MIN_LEFT_WIDTH = 216;
const MAX_LEFT_WIDTH = 440;

const DEFAULT_RIGHT_WIDTH = 344;
const MIN_RIGHT_WIDTH = 264;
const MAX_RIGHT_WIDTH = 540;

const DEFAULT_CONSOLE_HEIGHT = 210;
const MIN_CONSOLE_HEIGHT = 136;
const MAX_CONSOLE_HEIGHT = 380;

const MIN_CANVAS_WIDTH = 360;

const DEFAULT_PRESET = STUDIO_EXAMPLE_PROMPTS[0];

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

function getDefaultDesktopSidebars() {
  if (typeof window === "undefined") {
    return { left: true, right: true };
  }
  const w = window.innerWidth;
  return {
    left: w >= 1200,
    right: w >= 1024,
  };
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

  // Panel open + adjustable dimensions
  const [leftOpen, setLeftOpen] = useState(() => getDefaultDesktopSidebars().left);
  const [rightOpen, setRightOpen] = useState(() => getDefaultDesktopSidebars().right);
  const [leftWidth, setLeftWidth] = useState(DEFAULT_LEFT_WIDTH);
  const [rightWidth, setRightWidth] = useState(DEFAULT_RIGHT_WIDTH);
  const [consoleHeight, setConsoleHeight] = useState(DEFAULT_CONSOLE_HEIGHT);
  const [activeResize, setActiveResize] = useState(null); // null | "left" | "right" | "bottom"
  const [isPromptOptionsOpen, setIsPromptOptionsOpen] = useState(false);

  // Generation transition state (inline over the fixed editor — never leaves the workspace)
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  // Bottom execution console state
  const [consoleExpanded, setConsoleExpanded] = useState(false);
  const [consoleTab, setConsoleTab] = useState("logs");

  // Simulation engine state
  const [simStatus, setSimStatus] = useState("idle"); // idle | running | paused | completed
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [executionLogs, setExecutionLogs] = useState([]);

  const workspaceRowRef = useRef(null);
  const canvasApiRef = useRef(null);
  const simTimerRef = useRef(null);
  const genTimersRef = useRef([]);
  const dragCleanupRef = useRef(null);

  const clearSimTimer = useCallback(() => {
    if (simTimerRef.current) {
      window.clearTimeout(simTimerRef.current);
      simTimerRef.current = null;
    }
  }, []);

  const clearGenTimers = useCallback(() => {
    genTimersRef.current.forEach((id) => window.clearTimeout(id));
    genTimersRef.current = [];
  }, []);

  const stopActiveResize = useCallback(() => {
    if (dragCleanupRef.current) {
      dragCleanupRef.current();
      dragCleanupRef.current = null;
    }
    setActiveResize(null);
  }, []);

  // Auto-collapse overlay sidebars when viewport narrows below desktop breakpoints.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqWide = window.matchMedia("(min-width: 1200px)");

    const handleBreakpoint = () => {
      if (!mqDesktop.matches) {
        setLeftOpen(false);
        setRightOpen(false);
      } else {
        setRightOpen(true);
        setLeftOpen(mqWide.matches);
      }
    };

    mqDesktop.addEventListener("change", handleBreakpoint);
    mqWide.addEventListener("change", handleBreakpoint);
    return () => {
      mqDesktop.removeEventListener("change", handleBreakpoint);
      mqWide.removeEventListener("change", handleBreakpoint);
    };
  }, []);

  useEffect(() => {
    return () => {
      clearSimTimer();
      clearGenTimers();
      if (dragCleanupRef.current) {
        dragCleanupRef.current();
        dragCleanupRef.current = null;
      }
    };
  }, [clearGenTimers, clearSimTimer]);

  const startPanelResize = (side) => (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();

    if (dragCleanupRef.current) {
      dragCleanupRef.current();
      dragCleanupRef.current = null;
    }

    const startX = event.clientX;
    const startY = event.clientY;
    const startSize =
      side === "left"
        ? leftWidth
        : side === "right"
          ? rightWidth
          : consoleHeight;
    const siblingWidth =
      side === "left"
        ? rightOpen
          ? rightWidth
          : 0
        : side === "right"
          ? leftOpen
            ? leftWidth
            : 0
          : 0;

    setActiveResize(side);

    const handlePointerMove = (moveEvent) => {
      const totalRowWidth =
        workspaceRowRef.current?.getBoundingClientRect().width || window.innerWidth;

      if (side === "left") {
        const dx = moveEvent.clientX - startX;
        const maxAllowed = Math.min(
          MAX_LEFT_WIDTH,
          Math.max(MIN_LEFT_WIDTH, totalRowWidth - siblingWidth - MIN_CANVAS_WIDTH),
        );
        setLeftWidth(
          Math.round(Math.min(maxAllowed, Math.max(MIN_LEFT_WIDTH, startSize + dx))),
        );
      } else if (side === "right") {
        const dx = startX - moveEvent.clientX;
        const maxAllowed = Math.min(
          MAX_RIGHT_WIDTH,
          Math.max(MIN_RIGHT_WIDTH, totalRowWidth - siblingWidth - MIN_CANVAS_WIDTH),
        );
        setRightWidth(
          Math.round(Math.min(maxAllowed, Math.max(MIN_RIGHT_WIDTH, startSize + dx))),
        );
      } else if (side === "bottom") {
        const dy = startY - moveEvent.clientY;
        const maxAllowed = Math.min(
          MAX_CONSOLE_HEIGHT,
          Math.max(MIN_CONSOLE_HEIGHT, Math.round(window.innerHeight * 0.5)),
        );
        setConsoleHeight(
          Math.round(Math.min(maxAllowed, Math.max(MIN_CONSOLE_HEIGHT, startSize + dy))),
        );
      }
    };

    const handlePointerUp = () => {
      stopActiveResize();
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    dragCleanupRef.current = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  };

  const handleSplitterKeyDown = (side) => (event) => {
    const step = 20;
    if (side === "left") {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setLeftWidth((w) => Math.min(MAX_LEFT_WIDTH, w + step));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setLeftWidth((w) => Math.max(MIN_LEFT_WIDTH, w - step));
      } else if (event.key === "Home") {
        event.preventDefault();
        setLeftWidth(DEFAULT_LEFT_WIDTH);
      }
    } else if (side === "right") {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setRightWidth((w) => Math.min(MAX_RIGHT_WIDTH, w + step));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setRightWidth((w) => Math.max(MIN_RIGHT_WIDTH, w - step));
      } else if (event.key === "Home") {
        event.preventDefault();
        setRightWidth(DEFAULT_RIGHT_WIDTH);
      }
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
        setConsoleTab("output");
      }
    }, delay);

    return () => clearSimTimer();
  }, [blueprint?.nodes, clearSimTimer, currentStepIndex, simStatus]);

  const handleGenerateWorkflow = useCallback(
    (inputState) => {
      clearGenTimers();
      clearSimTimer();

      const nextBlueprint = generateAutomationBlueprint(inputState);
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      const commitBlueprint = () => {
        setHistory((prev) => {
          const sliced = prev.slice(0, historyIndex + 1);
          return [...sliced, nextBlueprint];
        });
        setHistoryIndex((idx) => idx + 1);
        setSimStatus("idle");
        setCurrentStepIndex(-1);
        setExecutionLogs([]);
        setSelectedNodeId(nextBlueprint.nodes?.[0]?.id || null);
        setIsGenerating(false);
        setActiveStageIndex(0);
      };

      if (reduced) {
        commitBlueprint();
        return;
      }

      setIsGenerating(true);
      setActiveStageIndex(0);

      const stepMs = 150;
      GENERATION_STAGES.forEach((_, idx) => {
        const id = window.setTimeout(() => {
          setActiveStageIndex(idx);
        }, idx * stepMs);
        genTimersRef.current.push(id);
      });

      const finishId = window.setTimeout(() => {
        commitBlueprint();
      }, GENERATION_STAGES.length * stepMs + 100);
      genTimersRef.current.push(finishId);
    },
    [clearGenTimers, clearSimTimer, historyIndex],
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
    setIsPromptOptionsOpen(false);
    setConsoleExpanded(true);
    if (simStatus === "completed") {
      setCurrentStepIndex(-1);
      setExecutionLogs([]);
      setConsoleTab("logs");
      setSimStatus("running");
      return;
    }
    if (simStatus === "idle") {
      setExecutionLogs([]);
      setConsoleTab("logs");
    }
    setSimStatus("running");
  };

  const handlePause = () => {
    clearSimTimer();
    setSimStatus("paused");
  };

  const handleReplay = () => {
    clearSimTimer();
    setIsPromptOptionsOpen(false);
    setConsoleExpanded(true);
    setCurrentStepIndex(-1);
    setExecutionLogs([]);
    setConsoleTab("logs");
    setSimStatus("running");
  };

  const handleReset = () => {
    resetSimulationState(blueprint);
    setConsoleTab("input");
  };

  const handleSelectNode = (nodeId) => {
    setSelectedNodeId(nodeId);
    if (nodeId && typeof window !== "undefined" && window.innerWidth < 1024) {
      setRightOpen(true);
      setLeftOpen(false);
    }
  };

  const handleSelectStepFromSidebar = (nodeId) => {
    setSelectedNodeId(nodeId);
    canvasApiRef.current?.focusNode(nodeId);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setLeftOpen(false);
      setRightOpen(true);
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

  return (
    <div
      data-simulator-shell="fixed"
      data-workflow-editor="n8n-inspired"
      data-domain={blueprint?.domain || ""}
      className={`relative flex min-h-[calc(100dvh-96px)] w-full flex-1 flex-col overflow-x-clip bg-[#030E22] text-white lg:h-full lg:min-h-0 lg:overflow-hidden ${
        activeResize === "left" || activeResize === "right"
          ? "select-none cursor-col-resize"
          : activeResize === "bottom"
            ? "select-none cursor-row-resize"
            : ""
      }`}
    >
      {/* A. Top Editor Toolbar */}
      <StudioEditorToolbar
        blueprint={blueprint}
        simStatus={simStatus}
        currentStepIndex={currentStepIndex}
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        onToggleLeft={() => {
          setLeftOpen((prev) => {
            const next = !prev;
            if (next && typeof window !== "undefined" && window.innerWidth < 1024) {
              setRightOpen(false);
            }
            return next;
          });
        }}
        onToggleRight={() => {
          setRightOpen((prev) => {
            const next = !prev;
            if (next && typeof window !== "undefined" && window.innerWidth < 1024) {
              setLeftOpen(false);
            }
            return next;
          });
        }}
        onRunOrResume={handleRunOrResume}
        onPause={handlePause}
        onReplay={handleReplay}
        onReset={handleReset}
        onZoomIn={() => canvasApiRef.current?.zoomIn()}
        onZoomOut={() => canvasApiRef.current?.zoomOut()}
        onFitView={() => canvasApiRef.current?.fitToScreen()}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenPromptDrawer={() => setIsPromptOptionsOpen((prev) => !prev)}
      />

      {/* Middle 3-Column Resizable Editor Workspace */}
      <div
        ref={workspaceRowRef}
        className="relative flex min-h-[420px] flex-1 overflow-hidden lg:min-h-0"
      >
        {/* Mobile/Tablet Backdrop when a slide-over sidebar is open */}
        {(leftOpen || rightOpen) && (
          <button
            type="button"
            aria-label="Close open sidebar panel"
            onClick={() => {
              setLeftOpen(false);
              setRightOpen(false);
            }}
            className="absolute inset-0 z-30 cursor-default border-0 bg-[#020817]/65 backdrop-blur-[2px] lg:hidden"
          />
        )}

        {/* B. Resizable Left Sidebar */}
        {leftOpen && (
          <>
            <div
              data-left-sidebar-frame="true"
              style={{ "--panel-w": `${leftWidth}px` }}
              className="absolute inset-y-0 left-0 z-40 w-[min(86vw,300px)] shrink-0 shadow-2xl lg:static lg:z-auto lg:w-[var(--panel-w)] lg:shadow-none"
            >
              <StudioLeftSidebar
                blueprint={blueprint}
                selectedNodeId={selectedNodeId}
                simStatus={simStatus}
                currentStepIndex={currentStepIndex}
                onSelectStep={handleSelectStepFromSidebar}
                onDiscussAutomation={handleDiscussAutomation}
                onCloseMobile={() => setLeftOpen(false)}
              />
            </div>

            {/* Drag Handle: Left Sidebar Width */}
            <div
              role="separator"
              data-resize-handle="left"
              aria-orientation="vertical"
              aria-label="Resize left workflow info sidebar"
              aria-valuemin={MIN_LEFT_WIDTH}
              aria-valuemax={MAX_LEFT_WIDTH}
              aria-valuenow={leftWidth}
              tabIndex={0}
              onPointerDown={startPanelResize("left")}
              onDoubleClick={() => setLeftWidth(DEFAULT_LEFT_WIDTH)}
              onKeyDown={handleSplitterKeyDown("left")}
              title="Drag to adjust left sidebar width (double-click to reset)"
              className={`group relative z-20 hidden w-[7px] -mx-[3px] shrink-0 cursor-col-resize items-center justify-center focus:outline-none lg:flex`}
            >
              <span
                className={`h-full w-[2px] transition-colors ${
                  activeResize === "left"
                    ? "bg-cyan-300 shadow-[0_0_10px_rgba(56,189,248,0.85)]"
                    : "bg-transparent group-hover:bg-cyan-400/60 group-focus-visible:bg-cyan-300"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute flex flex-col gap-1 rounded-full border px-[2px] py-2 transition-opacity ${
                  activeResize === "left"
                    ? "border-cyan-300/60 bg-[#08224A] opacity-100"
                    : "border-white/15 bg-[#061838]/90 opacity-45 group-hover:border-cyan-300/50 group-hover:opacity-100"
                }`}
              >
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
              </span>
            </div>
          </>
        )}

        {/* C. Central Interactive Node-Based Workflow Canvas */}
        <StudioCanvasStage
          canvasApiRef={canvasApiRef}
          blueprint={blueprint}
          selectedNodeId={selectedNodeId}
          onSelectNode={handleSelectNode}
          simStatus={simStatus}
          currentStepIndex={currentStepIndex}
          isResizingPanels={Boolean(activeResize)}
          topOverlay={
            <StudioPromptBar
              formState={formState}
              onChange={setFormState}
              onGenerate={handleGenerateWorkflow}
              isOptionsOpen={isPromptOptionsOpen}
              onToggleOptions={() => setIsPromptOptionsOpen((prev) => !prev)}
              onCloseOptions={() => setIsPromptOptionsOpen(false)}
              isGenerating={isGenerating}
              activeStageIndex={activeStageIndex}
            />
          }
        />

        {/* D. Resizable Right Sidebar — Node Inspector */}
        {rightOpen && (
          <>
            {/* Drag Handle: Right Inspector Width */}
            <div
              role="separator"
              data-resize-handle="right"
              aria-orientation="vertical"
              aria-label="Resize right node inspector sidebar"
              aria-valuemin={MIN_RIGHT_WIDTH}
              aria-valuemax={MAX_RIGHT_WIDTH}
              aria-valuenow={rightWidth}
              tabIndex={0}
              onPointerDown={startPanelResize("right")}
              onDoubleClick={() => setRightWidth(DEFAULT_RIGHT_WIDTH)}
              onKeyDown={handleSplitterKeyDown("right")}
              title="Drag to adjust node inspector width (double-click to reset)"
              className="group relative z-20 hidden w-[7px] -mx-[3px] shrink-0 cursor-col-resize items-center justify-center focus:outline-none lg:flex"
            >
              <span
                className={`h-full w-[2px] transition-colors ${
                  activeResize === "right"
                    ? "bg-cyan-300 shadow-[0_0_10px_rgba(56,189,248,0.85)]"
                    : "bg-transparent group-hover:bg-cyan-400/60 group-focus-visible:bg-cyan-300"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute flex flex-col gap-1 rounded-full border px-[2px] py-2 transition-opacity ${
                  activeResize === "right"
                    ? "border-cyan-300/60 bg-[#08224A] opacity-100"
                    : "border-white/15 bg-[#061838]/90 opacity-45 group-hover:border-cyan-300/50 group-hover:opacity-100"
                }`}
              >
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
                <span className="h-1 w-1 rounded-full bg-cyan-300/80" />
              </span>
            </div>

            <div
              data-right-sidebar-frame="true"
              style={{ "--panel-w": `${rightWidth}px` }}
              className="absolute inset-y-0 right-0 z-40 w-[min(90vw,350px)] shrink-0 shadow-2xl lg:static lg:z-auto lg:w-[var(--panel-w)] lg:shadow-none"
            >
              <StudioRightInspector
                blueprint={blueprint}
                selectedNodeId={selectedNodeId}
                simStatus={simStatus}
                currentStepIndex={currentStepIndex}
                onSelectNode={(nodeId) => {
                  setSelectedNodeId(nodeId);
                  if (nodeId) {
                    canvasApiRef.current?.focusNode(nodeId);
                  }
                }}
                onCloseMobile={() => setRightOpen(false)}
              />
            </div>
          </>
        )}
      </div>

      {/* E. Collapsible & Vertically Resizable Bottom Execution Console */}
      <StudioBottomConsole
        blueprint={blueprint}
        simStatus={simStatus}
        currentStepIndex={currentStepIndex}
        executionLogs={executionLogs}
        isExpanded={consoleExpanded}
        activeTab={consoleTab}
        panelHeight={consoleHeight}
        onStartResize={startPanelResize("bottom")}
        onResetHeight={() => setConsoleHeight(DEFAULT_CONSOLE_HEIGHT)}
        onToggleExpand={() => setConsoleExpanded((prev) => !prev)}
        onSelectTab={setConsoleTab}
        onSelectNode={handleSelectStepFromSidebar}
      />
    </div>
  );
};

export default AutomationStudio;
