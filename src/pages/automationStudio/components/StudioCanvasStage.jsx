import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Database,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { getNodeVisual } from "../config/nodeVisuals";
import { NODE_CARD_HEIGHT, NODE_CARD_WIDTH } from "../engine/workflowGenerator";

const MIN_ZOOM = 0.42;
const MAX_ZOOM = 1.65;

function clampZoom(value) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(value.toFixed(2))));
}

function buildEdgePath(sourceNode, targetNode) {
  const x1 = sourceNode.position.x + NODE_CARD_WIDTH;
  const y1 = sourceNode.position.y + NODE_CARD_HEIGHT / 2;
  const x2 = targetNode.position.x;
  const y2 = targetNode.position.y + NODE_CARD_HEIGHT / 2;

  // Standard left-to-right cubic Bezier curve
  if (x2 >= x1 - 10) {
    const dx = Math.max(46, (x2 - x1) * 0.48);
    const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    return {
      path,
      labelX: (x1 + x2) / 2,
      labelY: (y1 + y2) / 2 - 14,
      isRowWrap: false,
    };
  }

  // Row-wrap corridor curve: exits right handle, glides smoothly through the open channel between rows, enters left handle.
  const outStub = 34;
  const inStub = 34;
  const midY = Math.round((y1 + y2) / 2);
  const r = 18;
  const rightX = x1 + outStub;
  const leftX = x2 - inStub;

  const path = [
    `M ${x1} ${y1}`,
    `L ${rightX - r} ${y1}`,
    `Q ${rightX} ${y1} ${rightX} ${y1 + r}`,
    `L ${rightX} ${midY - r}`,
    `Q ${rightX} ${midY} ${rightX - r} ${midY}`,
    `L ${leftX + r} ${midY}`,
    `Q ${leftX} ${midY} ${leftX} ${midY + r}`,
    `L ${leftX} ${y2 - r}`,
    `Q ${leftX} ${y2} ${leftX + r} ${y2}`,
    `L ${x2} ${y2}`,
  ].join(" ");

  return {
    path,
    labelX: (leftX + rightX) / 2,
    labelY: midY - 13,
    isRowWrap: true,
  };
}

const StudioCanvasStage = ({
  canvasApiRef,
  blueprint,
  selectedNodeId,
  onSelectNode,
  simStatus,
  currentStepIndex,
  topOverlay,
  isResizingPanels = false,
  showQuickHint = false,
  showSafetyPill = true,
  highlightTarget = null,
}) => {
  const containerRef = useRef(null);
  const [viewport, setViewport] = useState({ x: 36, y: 84, zoom: 0.92 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef(null);

  const nodes = useMemo(() => blueprint?.nodes || [], [blueprint?.nodes]);
  const connections = useMemo(() => blueprint?.connections || [], [blueprint?.connections]);

  const nodeMap = useMemo(() => {
    const map = new Map();
    nodes.forEach((n, idx) => map.set(n.id, { node: n, index: idx }));
    return map;
  }, [nodes]);

  const bounds = useMemo(() => {
    if (nodes.length === 0) {
      return { minX: 0, minY: 0, maxX: 900, maxY: 420, width: 900, height: 420 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const node of nodes) {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + NODE_CARD_WIDTH);
      maxY = Math.max(maxY, node.position.y + NODE_CARD_HEIGHT);
    }

    return {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(300, maxX - minX),
      height: Math.max(200, maxY - minY),
    };
  }, [nodes]);

  const fitToScreen = useCallback(() => {
    const el = containerRef.current;
    if (!el || nodes.length === 0) return;

    const rect = el.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 80) return;

    // Full breathing canvas — all controls live neatly in the left control panel!
    const padLeft = rect.width < 640 ? 18 : 28;
    const padRight = rect.width < 640 ? 18 : 28;
    const padTop = topOverlay ? 62 : 24;
    const padBottom = 54;

    const availW = Math.max(220, rect.width - padLeft - padRight);
    const availH = Math.max(180, rect.height - padTop - padBottom);

    const scaleX = availW / (bounds.width + 18);
    const scaleY = availH / (bounds.height + 16);
    const nextZoom = clampZoom(Math.min(1.16, scaleX, scaleY));

    const contentCenterX = bounds.minX + bounds.width / 2;
    const contentCenterY = bounds.minY + bounds.height / 2;
    const viewCenterX = padLeft + availW / 2;
    const viewCenterY = padTop + availH / 2;

    setViewport({
      zoom: nextZoom,
      x: Math.round(viewCenterX - contentCenterX * nextZoom),
      y: Math.round(viewCenterY - contentCenterY * nextZoom),
    });
  }, [bounds, nodes.length, topOverlay]);

  const zoomBy = useCallback((delta) => {
    const el = containerRef.current;
    setViewport((prev) => {
      const nextZoom = clampZoom(prev.zoom + delta);
      if (nextZoom === prev.zoom || !el) return prev;
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: Math.round(cx - (cx - prev.x) * ratio),
        y: Math.round(cy - (cy - prev.y) * ratio),
      };
    });
  }, []);

  const resetView = useCallback(() => {
    fitToScreen();
  }, [fitToScreen]);

  const focusNode = useCallback(
    (nodeId) => {
      const entry = nodeMap.get(nodeId);
      const el = containerRef.current;
      if (!entry || !el) return;
      const rect = el.getBoundingClientRect();
      const targetZoom = Math.max(viewport.zoom, 0.85);
      const nodeCenterX = entry.node.position.x + NODE_CARD_WIDTH / 2;
      const nodeCenterY = entry.node.position.y + NODE_CARD_HEIGHT / 2;
      setViewport({
        zoom: targetZoom,
        x: Math.round(rect.width / 2 - nodeCenterX * targetZoom),
        y: Math.round((rect.height + 40) / 2 - nodeCenterY * targetZoom),
      });
    },
    [nodeMap, viewport.zoom],
  );

  useImperativeHandle(
    canvasApiRef,
    () => ({
      zoomIn: () => zoomBy(0.14),
      zoomOut: () => zoomBy(-0.14),
      fitToScreen,
      resetView,
      focusNode,
    }),
    [fitToScreen, focusNode, resetView, zoomBy],
  );

  // Auto-fit when blueprint changes or window resizes (stay calm while user drags sidebar splitters).
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      fitToScreen();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [blueprint?.id, fitToScreen]);

  // Auto-refit cleanly when sidebars toggle or canvas container resizes (calm during manual splitter drag).
  useEffect(() => {
    if (isResizingPanels) return undefined;
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;

    let raf = null;
    const observer = new ResizeObserver(() => {
      if (raf !== null) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        raf = null;
        fitToScreen();
      });
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, [fitToScreen, isResizingPanels]);

  // Smooth cursor-anchored wheel zoom inside canvas only (never hijacks outside page scroll on mobile).
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const handleWheel = (event) => {
      // Allow zooming cleanly on desktop canvas; skip if event came from a scrollable overlay inside the canvas.
      if (event.target instanceof Element && event.target.closest("[data-canvas-overlay='true']")) {
        return;
      }
      event.preventDefault();

      const rect = el.getBoundingClientRect();
      const pointerX = event.clientX - rect.left;
      const pointerY = event.clientY - rect.top;
      const direction = event.deltaY < 0 ? 1 : -1;
      const step = event.ctrlKey ? 0.08 : 0.1;

      setViewport((prev) => {
        const nextZoom = clampZoom(prev.zoom + direction * step);
        if (nextZoom === prev.zoom) return prev;
        const ratio = nextZoom / prev.zoom;
        return {
          zoom: nextZoom,
          x: Math.round(pointerX - (pointerX - prev.x) * ratio),
          y: Math.round(pointerY - (pointerY - prev.y) * ratio),
        };
      });
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (
      event.target instanceof Element &&
      (event.target.closest("[data-workflow-node]") ||
        event.target.closest("[data-canvas-overlay='true']") ||
        event.target.closest("button"))
    ) {
      return;
    }

    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsPanning(true);
    panStartRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: viewport.x,
      originY: viewport.y,
      moved: false,
    };
  };

  const handlePointerMove = (event) => {
    if (!panStartRef.current) return;
    const dx = event.clientX - panStartRef.current.startX;
    const dy = event.clientY - panStartRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      panStartRef.current.moved = true;
    }
    setViewport((prev) => ({
      ...prev,
      x: Math.round(panStartRef.current.originX + dx),
      y: Math.round(panStartRef.current.originY + dy),
    }));
  };

  const handlePointerUp = () => {
    if (panStartRef.current && !panStartRef.current.moved) {
      // Clicking empty canvas deselects node so Right Sidebar shows Workflow Overview.
      onSelectNode(null);
    }
    panStartRef.current = null;
    setIsPanning(false);
  };

  const gridSpacing = Math.max(16, Math.round(26 * viewport.zoom));
  const svgWorldWidth = Math.max(1800, bounds.maxX + 360);
  const svgWorldHeight = Math.max(900, bounds.maxY + 260);

  return (
    <div
      ref={containerRef}
      data-workflow-canvas="interactive"
      data-zoom={Math.round(viewport.zoom * 100)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative h-full min-h-[calc(100dvh-96px)] w-full flex-1 select-none overflow-hidden bg-[#030E22] touch-none lg:min-h-0 ${
        isPanning ? "cursor-grabbing" : "cursor-grab"
      } ${highlightTarget === "canvas" ? "ring-2 ring-inset ring-cyan-300/80" : ""}`}
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(125, 211, 252, 0.17) 1px, transparent 1px)",
        backgroundSize: `${gridSpacing}px ${gridSpacing}px`,
        backgroundPosition: `${viewport.x}px ${viewport.y}px`,
      }}
    >
      {/* Subtle ambient depth glows (non-intrusive, InnoInventive identity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-[280px] w-[280px] rounded-full bg-cyan-500/[0.045] blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-10 h-[280px] w-[280px] rounded-full bg-violet-500/[0.05] blur-[110px]"
      />

      {/* Top-Left Minimal Floating Header Pill (Workflow Title + Controls toggle when collapsed) */}
      {topOverlay && (
        <div
          data-canvas-overlay="true"
          className="pointer-events-none absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-3.5"
        >
          <div className="pointer-events-auto flex max-w-full items-center gap-2">
            {topOverlay}
          </div>
        </div>
      )}

      {/* Interactive World Plane (GPU translated + scaled SVG Edges + HTML Nodes) */}
      <div
        className="absolute left-0 top-0 origin-top-left will-change-transform"
        style={{
          transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.zoom})`,
        }}
      >
        {/* SVG Layer: Directional Cubic Bezier Edges + Live Execution Flow Pulse */}
        <svg
          width={svgWorldWidth}
          height={svgWorldHeight}
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="studio-arrow-idle"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="rgba(125, 211, 252, 0.45)" />
            </marker>
            <marker
              id="studio-arrow-active"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38BDF8" />
            </marker>
            <marker
              id="studio-arrow-done"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34D399" />
            </marker>
          </defs>

          {connections.map((edge) => {
            const fromEntry = nodeMap.get(edge.from);
            const toEntry = nodeMap.get(edge.to);
            if (!fromEntry || !toEntry) return null;

            const geom = buildEdgePath(fromEntry.node, toEntry.node);
            const isActiveEdge =
              simStatus === "running" && currentStepIndex === toEntry.index;
            const isCompletedEdge =
              currentStepIndex > toEntry.index ||
              (simStatus === "completed" && currentStepIndex >= toEntry.index);

            const strokeColor = isActiveEdge
              ? "#38BDF8"
              : isCompletedEdge
                ? "rgba(52, 211, 153, 0.78)"
                : "rgba(125, 211, 252, 0.28)";
            const markerEnd = isActiveEdge
              ? "url(#studio-arrow-active)"
              : isCompletedEdge
                ? "url(#studio-arrow-done)"
                : "url(#studio-arrow-idle)";

            return (
              <g key={edge.id} data-workflow-edge={edge.id}>
                {/* Subtle halo under active/completed edges */}
                {(isActiveEdge || isCompletedEdge) && (
                  <path
                    d={geom.path}
                    fill="none"
                    stroke={isActiveEdge ? "rgba(56, 189, 248, 0.28)" : "rgba(52, 211, 153, 0.16)"}
                    strokeWidth={isActiveEdge ? 7 : 5}
                    strokeLinecap="round"
                  />
                )}

                {/* Main directional curve */}
                <path
                  id={`edge-path-${edge.id}`}
                  d={geom.path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isActiveEdge ? 2.4 : 1.9}
                  strokeLinecap="round"
                  markerEnd={markerEnd}
                />

                {/* Animated dashed signal stream & moving data packet when edge is actively firing */}
                {isActiveEdge && (
                  <>
                    <path
                      d={geom.path}
                      fill="none"
                      stroke="#E0F2FE"
                      strokeWidth={2.2}
                      strokeDasharray="6 8"
                      strokeLinecap="round"
                      className="studio-edge-flow"
                    />
                    <circle r="4.5" fill="#67E8F9">
                      <animateMotion dur="0.65s" repeatCount="indefinite" path={geom.path} />
                    </circle>
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {/* Edge Midpoint Labels */}
        {connections.map((edge) => {
          const fromEntry = nodeMap.get(edge.from);
          const toEntry = nodeMap.get(edge.to);
          if (!fromEntry || !toEntry) return null;
          const geom = buildEdgePath(fromEntry.node, toEntry.node);
          const isActiveEdge = simStatus === "running" && currentStepIndex === toEntry.index;
          const isCompletedEdge =
            currentStepIndex > toEntry.index ||
            (simStatus === "completed" && currentStepIndex >= toEntry.index);

          return (
            <div
              key={`lbl-${edge.id}`}
              aria-hidden="true"
              style={{
                transform: `translate3d(${geom.labelX}px, ${geom.labelY}px, 0) translate(-50%, -50%)`,
              }}
              className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-[0.04em] transition-colors duration-200 ${
                isActiveEdge
                  ? "border-cyan-300/60 bg-[#07264D] text-cyan-100 shadow-[0_0_12px_rgba(25,211,255,0.28)]"
                  : isCompletedEdge
                    ? "border-emerald-300/35 bg-[#06223B] text-emerald-200/90"
                    : "border-white/[0.08] bg-[#04142E]/92 text-blue-100/50"
              }`}
            >
              {edge.label}
            </div>
          );
        })}

        {/* Interactive Node Cards Layer */}
        {nodes.map((node, index) => {
          const visual = getNodeVisual(node.type);
          const NodeIcon = visual.icon;
          const isSelected = selectedNodeId === node.id;
          const isRunningNode = simStatus === "running" && currentStepIndex === index;
          const isPausedNode = simStatus === "paused" && currentStepIndex === index;
          const isDoneNode =
            currentStepIndex > index ||
            (simStatus === "completed" && currentStepIndex >= index);
          const hasInputHandle = index > 0;
          const hasOutputHandle = index < nodes.length - 1;

          return (
            <button
              key={node.id}
              type="button"
              data-workflow-node={node.id}
              data-node-status={
                isRunningNode
                  ? "running"
                  : isDoneNode
                    ? "completed"
                    : isPausedNode
                      ? "paused"
                      : "idle"
              }
              aria-pressed={isSelected}
              onClick={(event) => {
                event.stopPropagation();
                onSelectNode(node.id);
              }}
              style={{
                width: `${NODE_CARD_WIDTH}px`,
                height: `${NODE_CARD_HEIGHT}px`,
                transform: `translate3d(${node.position.x}px, ${node.position.y}px, 0)`,
              }}
              className={`group absolute left-0 top-0 flex cursor-pointer flex-col justify-between rounded-[16px] border p-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 ${
                isRunningNode
                  ? "border-cyan-300/80 bg-[linear-gradient(155deg,rgba(15,58,120,0.98),rgba(5,23,54,0.99))] shadow-[0_0_0_2px_rgba(56,189,248,0.28),0_18px_42px_rgba(25,211,255,0.26)]"
                  : isSelected
                    ? "border-cyan-300/65 bg-[linear-gradient(155deg,rgba(14,48,100,0.96),rgba(5,20,46,0.98))] shadow-[0_0_0_2px_rgba(56,189,248,0.18),0_16px_38px_rgba(0,0,0,0.48)]"
                    : isDoneNode
                      ? "border-emerald-300/40 bg-[linear-gradient(155deg,rgba(10,40,84,0.95),rgba(4,19,43,0.98))] shadow-[0_12px_28px_rgba(0,0,0,0.4)] hover:border-cyan-300/50"
                      : "border-white/[0.11] bg-[linear-gradient(155deg,rgba(10,36,78,0.94),rgba(4,18,41,0.98))] shadow-[0_14px_32px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-cyan-300/40"
              }`}
            >
              {/* Semantic top accent bar */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-4 top-0 h-[2px] rounded-full bg-gradient-to-r ${visual.accentBar} ${
                  isRunningNode || isSelected ? "opacity-100" : "opacity-65 group-hover:opacity-95"
                }`}
              />

              {/* Left Input Connection Handle */}
              {hasInputHandle && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -left-[7px] top-1/2 flex h-3.5 w-3.5 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-[#04142E] ${
                    isRunningNode
                      ? "border-cyan-300 shadow-[0_0_10px_rgba(56,189,248,0.9)]"
                      : isDoneNode
                        ? "border-emerald-300"
                        : "border-cyan-300/50 group-hover:border-cyan-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isRunningNode
                        ? "bg-cyan-300"
                        : isDoneNode
                          ? "bg-emerald-300"
                          : "bg-cyan-300/60"
                    }`}
                  />
                </span>
              )}

              {/* Right Output Connection Handle */}
              {hasOutputHandle && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-[7px] top-1/2 flex h-3.5 w-3.5 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-[#04142E] ${
                    isDoneNode
                      ? "border-emerald-300"
                      : isRunningNode
                        ? "border-cyan-300 shadow-[0_0_10px_rgba(56,189,248,0.9)]"
                        : "border-cyan-300/50 group-hover:border-cyan-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isDoneNode
                        ? "bg-emerald-300"
                        : isRunningNode
                          ? "bg-cyan-300"
                          : "bg-cyan-300/60"
                    }`}
                  />
                </span>
              )}

              {/* Top Row: Icon + Title + Live Execution Status */}
              <div className="flex w-full items-start gap-2.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] ${visual.iconRing}`}
                >
                  <NodeIcon size={16} strokeWidth={1.9} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`truncate rounded-md border px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.11em] ${visual.badgeClass}`}
                    >
                      {String(index + 1).padStart(2, "0")} · {visual.label}
                    </span>

                    <div className="flex shrink-0 items-center gap-1">
                      {index === 0 && (
                        <span className="rounded bg-cyan-400/18 px-1 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-cyan-200">
                          Start
                        </span>
                      )}
                      {index === nodes.length - 1 && (
                        <span className="rounded bg-emerald-400/18 px-1 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-emerald-200">
                          End
                        </span>
                      )}
                      {isRunningNode ? (
                        <Loader2 size={14} className="animate-spin text-cyan-300" />
                      ) : isDoneNode ? (
                        <CheckCircle2 size={14} className="text-emerald-300" />
                      ) : (
                        <span className="block h-2 w-2 rounded-full bg-blue-200/30" />
                      )}
                    </div>
                  </div>

                  <h3 className="mt-1 truncate text-[13.5px] font-semibold leading-tight tracking-[-0.01em] text-white">
                    {node.label}
                  </h3>
                </div>
              </div>

              {/* Middle: Clean 2-Line Human-Friendly Description */}
              <p className="mt-1.5 line-clamp-2 text-[10.5px] leading-[1.38] text-blue-100/68">
                {node.purpose}
              </p>

              {/* Bottom Footer: Sample Data Count + Interactive Inspect Hint */}
              <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-1.5">
                <span className="inline-flex items-center gap-1 font-mono text-[9px] text-cyan-200/72">
                  <Database size={9} />
                  {Object.keys(node.outputPreview || {}).length} fields
                </span>
                <span
                  className={`font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
                    isSelected
                      ? "text-cyan-200"
                      : "text-blue-200/45 group-hover:text-cyan-200"
                  }`}
                >
                  {isSelected ? "Inspecting" : "Inspect →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom-Left Floating Canvas Viewport Controls */}
      <div
        data-canvas-overlay="true"
        className="absolute bottom-3 left-3 z-20 flex items-center gap-1 rounded-xl border border-white/[0.10] bg-[#04142E]/92 p-1 shadow-[0_12px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:bottom-4 sm:left-4"
      >
        <button
          type="button"
          onClick={() => zoomBy(-0.14)}
          aria-label="Zoom out"
          title="Zoom out"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-blue-100/80 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <Minus size={14} />
        </button>

        <span className="min-w-[42px] text-center font-mono text-[11px] font-medium text-cyan-100/90">
          {Math.round(viewport.zoom * 100)}%
        </span>

        <button
          type="button"
          onClick={() => zoomBy(0.14)}
          aria-label="Zoom in"
          title="Zoom in"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-blue-100/80 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <Plus size={14} />
        </button>

        <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-white/[0.10]" />

        <button
          type="button"
          onClick={fitToScreen}
          aria-label="Fit workflow to screen"
          title="Fit to screen"
          className="flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-blue-100/80 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <Maximize2 size={12} />
          <span className="hidden sm:inline">Fit</span>
        </button>

        <button
          type="button"
          onClick={resetView}
          aria-label="Reset viewport"
          title="Reset viewport"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-blue-100/75 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <RotateCcw size={12} />
        </button>
      </div>

      {/* Gentle Human-Friendly Bottom-Center Tip (disappears once user starts exploring) */}
      {showQuickHint && (
        <div
          data-canvas-overlay="true"
          className="pointer-events-none absolute bottom-3.5 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-cyan-300/22 bg-[#04142E]/92 px-3.5 py-1.5 text-[11.5px] text-cyan-100/88 shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl xl:flex"
        >
          <span>Click any step card to see its plain-English details on the left</span>
        </div>
      )}

      {/* Bottom-Right Safety Indicator (shown when Left Panel is collapsed so there's zero duplicate text) */}
      {showSafetyPill && (
        <div
          data-canvas-overlay="true"
          title="Safe Demo — Sample Data Only. No live integrations or external actions."
          className="pointer-events-none absolute bottom-3 right-3 z-20 hidden max-w-[calc(100%-220px)] items-center gap-1.5 rounded-xl border border-cyan-300/20 bg-[#04142E]/90 px-3 py-1.5 text-[11px] text-cyan-100/85 shadow-[0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-xl md:flex sm:bottom-4 sm:right-4"
        >
          <ShieldCheck size={13} className="shrink-0 text-cyan-300" />
          <span className="truncate">Safe Demo · Sample Data Only</span>
        </div>
      )}
    </div>
  );
};

export default StudioCanvasStage;
