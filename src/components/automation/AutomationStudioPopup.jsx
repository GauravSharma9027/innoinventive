import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Clock, Cpu, Inbox, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import HeroActionButton from "../UI/HeroActionButton";
import PremiumIconBadge from "../UI/PremiumIconBadge";

const STORAGE_KEY = "innoinventive_automation_popup_dismissed_at";
const DEFAULT_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
const INITIAL_DELAY_MS = 2600;
const FABRIC_OPEN_MS = 720;
const FABRIC_CLOSE_MS = 740;
const REDUCED_MOTION_MS = 180;
const CATCH_PULSE_MS = 540;

function isWithinCooldown(cooldownMs) {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return false;
    const timestamp = Number(saved);
    return Number.isFinite(timestamp) && Date.now() - timestamp < cooldownMs;
  } catch {
    return false;
  }
}

function recordDismissal() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage restriction errors in private browsing modes.
  }
}

function prefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function computeAnchorVector(anchorElement, dialogElement) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let originX;
  let originY;

  if (dialogElement) {
    const rect = dialogElement.getBoundingClientRect();
    originX = rect.left + rect.width * 0.92;
    originY = rect.top + rect.height * 0.88;
  } else {
    const isSm = vw >= 640;
    const estWidth = Math.min(740, vw - (isSm ? 48 : 32));
    const estHeight = isSm ? 374 : 485;
    const estLeft = (vw - estWidth) / 2;
    const estTop = (vh - estHeight) / 2;
    originX = estLeft + estWidth * 0.92;
    originY = estTop + estHeight * 0.88;
  }

  let targetX = vw - 116;
  let targetY = vh - 44;

  if (anchorElement) {
    const anchorRect = anchorElement.getBoundingClientRect();
    if (anchorRect.width > 0 && anchorRect.height > 0) {
      targetX = anchorRect.left + anchorRect.width / 2;
      targetY = anchorRect.top + anchorRect.height / 2;
    }
  }

  return {
    tx: Math.round(targetX - originX),
    ty: Math.round(targetY - originY),
  };
}

const PreviewStages = [
  { label: "Trigger", sub: "Form / Sheet / Chat", icon: Inbox },
  { label: "Smart Logic", sub: "Validate & Route", icon: Cpu },
  { label: "Output", sub: "Structured Preview", icon: Send },
];

const AutomationStudioPopup = ({ cooldownMs = DEFAULT_COOLDOWN_MS }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Modal lifecycle: "closed" | "opening" | "open" | "closing"
  const [modalState, setModalState] = useState("closed");
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [pullVector, setPullVector] = useState({ tx: 220, ty: 180 });
  const [showCatchPulse, setShowCatchPulse] = useState(false);

  const dialogRef = useRef(null);
  const anchorRef = useRef(null);
  const fabButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const openedViaFabRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);
  const closingLockRef = useRef(false);
  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const catchTimerRef = useRef(null);

  const isStudioRoute = location.pathname.startsWith("/automation-studio");
  const isMounted = modalState !== "closed";
  const isOpening = modalState === "opening";
  const isClosing = modalState === "closing";

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const clearCatchTimer = useCallback(() => {
    if (catchTimerRef.current) {
      window.clearTimeout(catchTimerRef.current);
      catchTimerRef.current = null;
    }
  }, []);

  const finishOpen = useCallback(() => {
    clearOpenTimer();
    setModalState((current) => (current === "opening" ? "open" : current));
  }, [clearOpenTimer]);

  const openModal = useCallback(
    (viaFab = false) => {
      if (closingLockRef.current) return;
      clearOpenTimer();
      clearCloseTimer();
      clearCatchTimer();
      setShowCatchPulse(false);

      openedViaFabRef.current = viaFab;
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      const reduced = prefersReducedMotion();
      setIsReducedMotion(reduced);

      if (!reduced) {
        setPullVector(computeAnchorVector(anchorRef.current, null));
      }

      setModalState("opening");

      const duration = reduced ? REDUCED_MOTION_MS : FABRIC_OPEN_MS;
      openTimerRef.current = window.setTimeout(() => {
        finishOpen();
      }, duration + 40);
    },
    [clearCatchTimer, clearCloseTimer, clearOpenTimer, finishOpen],
  );

  const finishClose = useCallback(() => {
    if (!closingLockRef.current) return;
    clearCloseTimer();
    closingLockRef.current = false;
    shouldRestoreFocusRef.current = true;
    setModalState("closed");
    setShowCatchPulse(true);

    clearCatchTimer();
    catchTimerRef.current = window.setTimeout(() => {
      setShowCatchPulse(false);
    }, CATCH_PULSE_MS);
  }, [clearCatchTimer, clearCloseTimer]);

  const startFabricClose = useCallback(() => {
    // Guard against repeated clicks / Escape presses during collapse.
    if (closingLockRef.current) return;
    closingLockRef.current = true;
    clearOpenTimer();
    recordDismissal();

    const reduced = prefersReducedMotion();
    setIsReducedMotion(reduced);

    if (!reduced) {
      // Measure live dialog rect when settled in "open", or centered footprint if interrupted mid-open.
      const settledDialog = modalState === "open" ? dialogRef.current : null;
      setPullVector(computeAnchorVector(anchorRef.current, settledDialog));
    }

    setModalState("closing");

    clearCloseTimer();
    const duration = reduced ? REDUCED_MOTION_MS : FABRIC_CLOSE_MS;
    closeTimerRef.current = window.setTimeout(() => {
      finishClose();
    }, duration + 40);
  }, [clearCloseTimer, clearOpenTimer, finishClose, modalState]);

  // Cleanup timers on unmount.
  useEffect(() => {
    return () => {
      clearOpenTimer();
      clearCloseTimer();
      clearCatchTimer();
    };
  }, [clearCatchTimer, clearCloseTimer, clearOpenTimer]);

  // Trigger once per cooldown window after initial paint, never on /automation-studio itself.
  useEffect(() => {
    if (isStudioRoute) {
      return undefined;
    }

    if (isWithinCooldown(cooldownMs)) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      if (!isWithinCooldown(cooldownMs)) {
        openModal(false);
      }
    }, INITIAL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [cooldownMs, isStudioRoute, openModal]);

  // Move focus cleanly into dialog on open, and restore focus AFTER unmount commit.
  useEffect(() => {
    if (modalState === "opening" || modalState === "open") {
      if (document.activeElement !== closeButtonRef.current) {
        const raf = window.requestAnimationFrame(() => {
          closeButtonRef.current?.focus({ preventScroll: true });
        });
        return () => window.cancelAnimationFrame(raf);
      }
      return undefined;
    }

    if (modalState === "closed" && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      if (openedViaFabRef.current && fabButtonRef.current) {
        fabButtonRef.current.focus({ preventScroll: true });
        return undefined;
      }
      const prev = previouslyFocusedRef.current;
      if (prev && prev.isConnected && prev !== document.body && prev !== document.documentElement) {
        prev.focus({ preventScroll: true });
      } else if (fabButtonRef.current) {
        fabButtonRef.current.focus({ preventScroll: true });
      }
    }
    return undefined;
  }, [modalState]);

  // Keep scroll locked throughout opening, open, and closing; restore ONLY after unmount.
  useEffect(() => {
    if (!isMounted) {
      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        startFabricClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isMounted, startFabricClose]);

  const handleLaunchStudio = () => {
    if (closingLockRef.current) return;
    clearOpenTimer();
    clearCloseTimer();
    recordDismissal();
    setModalState("closed");
    navigate("/automation-studio");
  };

  const handleDialogAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    if (
      isOpening &&
      (event.animationName === "automationFabricUnfold" ||
        event.animationName === "automationFabricReducedIn")
    ) {
      finishOpen();
      return;
    }
    if (
      isClosing &&
      (event.animationName === "automationFabricPull" ||
        event.animationName === "automationFabricReducedFade")
    ) {
      finishClose();
    }
  };

  if (typeof document === "undefined" || isStudioRoute) {
    return null;
  }

  const dialogMotionClass = isOpening
    ? isReducedMotion
      ? "automation-fabric-reduced-in"
      : "automation-fabric-unfold"
    : isClosing
      ? isReducedMotion
        ? "automation-fabric-reduced-fade"
        : "automation-fabric-pull"
      : "";

  const isAnimatingCloth = (isOpening || isClosing) && !isReducedMotion;

  return createPortal(
    <>
      {/* Bottom-right anchor & persistent Automation Studio launcher */}
      <div
        ref={anchorRef}
        className="pointer-events-none fixed bottom-3 right-3 z-[9990] sm:bottom-6 sm:right-6"
      >
        {modalState === "closed" ? (
          <div className="group relative pointer-events-auto">
            {showCatchPulse && !isReducedMotion && (
              <span
                aria-hidden="true"
                className="automation-anchor-ripple pointer-events-none absolute -inset-1 rounded-[20px] border border-cyan-300/70 shadow-[0_0_24px_rgba(25,211,255,0.45)]"
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 -z-10 rounded-[20px] bg-gradient-to-r from-cyan-400/20 via-blue-500/15 to-violet-500/20 opacity-75 blur-lg transition-opacity duration-300 group-hover:opacity-100"
            />
            <button
              ref={fabButtonRef}
              type="button"
              onClick={() => openModal(true)}
              aria-label="Open Automation Studio preview"
              aria-haspopup="dialog"
              className={`relative inline-flex max-w-[calc(100vw-1.5rem)] cursor-pointer items-center gap-2 rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-[#11376F]/95 via-[#081F44]/95 to-[#041128]/98 py-1.5 pl-1.5 pr-3.5 text-left text-white shadow-[0_6px_0_#020B20,0_16px_36px_rgba(22,119,255,0.28),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:border-cyan-200/50 hover:shadow-[0_9px_0_#020B20,0_22px_45px_rgba(25,211,255,0.26),inset_0_1px_0_rgba(255,255,255,0.22)] active:translate-y-[2px] active:shadow-[0_3px_0_#020B20,0_10px_22px_rgba(22,119,255,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:gap-2.5 sm:pr-4 ${
                showCatchPulse && !isReducedMotion ? "automation-anchor-catch" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent"
              />

              <span className="shrink-0">
                <PremiumIconBadge icon={Sparkles} size="default" />
              </span>

              <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[12px] font-semibold tracking-[-0.01em] text-white sm:text-[13px]">
                <span>Automation Studio</span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(25,211,255,0.95)]"
                />
              </span>
            </button>
          </div>
        ) : (
          /* Invisible sizing footprint so anchor coordinates stay exact while dialog is open */
          <div aria-hidden="true" className="h-[52px] w-[192px] sm:h-[54px] sm:w-[200px]" />
        )}
      </div>

      {isMounted && (
        <div
          className={`fixed inset-0 z-[99990] flex items-center justify-center p-4 sm:p-6 ${
            isClosing ? "pointer-events-none" : ""
          }`}
          role="presentation"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close Automation Studio preview prompt"
            onClick={startFabricClose}
            disabled={isClosing}
            className={`absolute inset-0 h-full w-full cursor-default border-0 bg-[#020817]/80 p-0 backdrop-blur-[6px] ${
              isClosing
                ? "automation-backdrop-exit"
                : isOpening
                  ? "automation-backdrop-enter"
                  : ""
            }`}
          />

          {/* Modal Container with Symmetric Silky Fabric Unfold (Open) & Pull (Close) */}
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="automation-popup-title"
            aria-describedby="automation-popup-desc"
            data-state={modalState}
            data-closing={isClosing ? "true" : "false"}
            onAnimationEnd={handleDialogAnimationEnd}
            style={{
              "--fabric-tx": `${pullVector.tx}px`,
              "--fabric-ty": `${pullVector.ty}px`,
            }}
            className={`relative z-10 w-full max-w-[740px] ${dialogMotionClass}`}
          >
            {/* Layered InnoInventive rear depth */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-4 bottom-[-10px] top-3 rounded-[28px] border border-blue-400/[0.08] bg-[#020B20]/95 shadow-[0_32px_70px_rgba(0,0,0,0.6)] ${
                isOpening && !isReducedMotion
                  ? "automation-fabric-rear-unfold"
                  : isClosing && !isReducedMotion
                    ? "automation-fabric-rear-lag"
                    : ""
              }`}
            />

            <div
              className={`relative max-h-[94svh] overscroll-contain rounded-[26px] border border-cyan-300/[0.22] bg-[linear-gradient(145deg,rgba(12,48,98,0.95),rgba(4,20,46,0.98))] p-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_35px_95px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:p-7 ${
                isOpening
                  ? isReducedMotion
                    ? "overflow-hidden"
                    : "automation-fabric-surface-unfold overflow-hidden"
                  : isClosing
                    ? isReducedMotion
                      ? "overflow-hidden"
                      : "automation-fabric-surface-gather overflow-hidden"
                    : "overflow-y-auto"
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent"
              />

              {/* Cloth-pleat lighting & pull-corner glow during unfold/pull */}
              {isAnimatingCloth && (
                <>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-30 rounded-[inherit] ${
                      isOpening ? "automation-fabric-sheen-open" : "automation-fabric-sheen-close"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-30 rounded-[inherit] ${
                      isOpening
                        ? "automation-fabric-pinch-glow-open"
                        : "automation-fabric-pinch-glow-close"
                    }`}
                  />
                </>
              )}

              <div
                className={
                  isOpening && !isReducedMotion
                    ? "automation-fabric-content-unfold"
                    : isClosing && !isReducedMotion
                      ? "automation-fabric-content-drift"
                      : ""
                }
              >
                {/* Top row: Headline + Premium Close Button */}
                <div className="flex items-start justify-between gap-4">
                  <h2
                    id="automation-popup-title"
                    className="text-[clamp(23px,3vw,32px)] font-semibold leading-[1.12] tracking-[-0.04em] text-white"
                  >
                    What if your business could run on{" "}
                    <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                      autopilot?
                    </span>
                  </h2>

                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={startFabricClose}
                    disabled={isClosing}
                    aria-label="Close modal"
                    className="group/close shrink-0 cursor-pointer rounded-[13px] border border-white/[0.08] bg-[#071B3A]/75 p-1 backdrop-blur-xl transition-all duration-300 hover:border-cyan-300/35 hover:bg-[#0A2348] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
                  >
                    <PremiumIconBadge icon={X} size="default" />
                  </button>
                </div>

                <p
                  id="automation-popup-desc"
                  className="mt-2.5 max-w-[600px] text-[13px] leading-6 text-blue-100/75 sm:text-[14px]"
                >
                  Tell us what&apos;s slowing your business down. Explore how a smarter automated workflow could simplify repetitive work — tailored live to your scenario.
                </p>

                {/* Compact 3-Node Workflow Strip */}
                <div
                  aria-hidden="true"
                  className="mt-5 grid grid-cols-3 gap-2 rounded-[18px] border border-cyan-300/[0.12] bg-[#04142E]/85 p-3 sm:gap-4 sm:px-5 sm:py-3.5"
                >
                  {PreviewStages.map((stage, index) => (
                    <div
                      key={stage.label}
                      className="relative flex flex-col items-center text-center sm:flex-row sm:items-center sm:gap-3 sm:text-left"
                    >
                      <div className="shrink-0 rounded-[14px] border border-white/[0.06] bg-[#081D3D]/85 p-1">
                        <PremiumIconBadge icon={stage.icon} size="default" />
                      </div>
                      <div className="min-w-0">
                        <span className="mt-1.5 block text-[11px] font-semibold text-white sm:mt-0 sm:text-[13px]">
                          {stage.label}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-blue-100/55 sm:text-[11px]">
                          {stage.sub}
                        </span>
                      </div>
                      {index < PreviewStages.length - 1 && (
                        <span className="pointer-events-none absolute -right-2.5 top-1/2 hidden h-px w-3 -translate-y-1/2 bg-gradient-to-r from-cyan-300/60 to-blue-400/20 sm:block" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-3.5">
                  <HeroActionButton
                    label="Build My Automation Preview"
                    icon={ArrowRight}
                    onClick={handleLaunchStudio}
                    variant="primary"
                  />

                  <HeroActionButton
                    label="Maybe Later"
                    icon={Clock}
                    onClick={startFabricClose}
                    variant="secondary"
                  />
                </div>

                {/* Safety Reassurance */}
                <div className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-3.5 text-[11px] text-blue-100/55">
                  <ShieldCheck size={14} className="shrink-0 text-cyan-300/80" />
                  <span>Explore a personalized simulation. No live integrations. No real-world actions.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
};

export default AutomationStudioPopup;
