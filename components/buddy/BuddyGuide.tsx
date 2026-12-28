"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BUDDY_WAYPOINTS,
  HERO_IDLE_LINE,
  OUTFIT_SEQUENCE,
  PAGE_GREETINGS,
  type BuddyExpression,
  type BuddyWaypointSpec,
} from "./buddyConfig";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "./buddyStore";
import { mountBuddyScene, type BuddyController } from "./buddyScene";
import {
  stopInworldSpeech,
  streamInworldSpeech,
} from "@/lib/inworldTtsClient";

const subscribeNoop = () => () => {};
const BASE_CANVAS_PX = 148;

interface VecSpring {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function smoothDampCoord(
  val: number,
  vel: number,
  target: number,
  smoothTime: number,
  dt: number,
): [number, number] {
  const omega = 2 / Math.max(0.0001, smoothTime);
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = val - target;
  const temp = (vel + omega * change) * dt;
  const nextVel = (vel - omega * temp) * exp;
  return [target + (change + temp) * exp, nextVel];
}

function findVisiblePerch(): HTMLElement | null {
  const perches = document.querySelectorAll<HTMLElement>("[data-buddy-perch]");
  for (const el of perches) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

function findVisibleMobileSpot(): HTMLElement | null {
  const el = document.querySelector<HTMLElement>("[data-buddy-mobile-spot]");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
}

/**
 * Detects the currently visible desktop waypoint section on any screen width
 * by checking each `[data-waypoint]` element or its enclosing `<section>`.
 */
function detectActiveSectionId(): string | null {
  const vh = window.innerHeight;
  const topBound = 68;
  const bottomBound = vh - 16;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-waypoint]"));

  let bestId: string | null = null;
  let bestOverlap = 0;

  for (const node of nodes) {
    const id = node.dataset.waypoint;
    if (!id || !BUDDY_WAYPOINTS[id]) continue;

    // On mobile the seat wrapper itself may be `hidden`, so climb to the closest visible section/ancestor
    let rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      let ancestor: HTMLElement | null =
        node.closest("section") ?? node.parentElement;
      while (ancestor && ancestor !== document.body) {
        const ar = ancestor.getBoundingClientRect();
        if (ar.width > 0 && ar.height > 0) {
          rect = ar;
          break;
        }
        ancestor = ancestor.parentElement;
      }
    }
    if (rect.width === 0 || rect.height === 0) continue;

    const visibleTop = Math.max(rect.top, topBound);
    const visibleBottom = Math.min(rect.bottom, bottomBound);
    const overlap = visibleBottom - visibleTop;

    if (overlap > 60 && overlap > bestOverlap) {
      bestOverlap = overlap;
      bestId = id;
    }
  }

  return bestId;
}

function isDarkDocument(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

function estimateRevealDurationMs(text: string): number {
  const words = text.split(/\s+/).filter(Boolean);
  // Crisp, lively real-time sweep (~125-155ms/word with brief punctuation breaths)
  let ms = 180;
  for (const w of words) {
    ms += 105 + Math.min(w.length, 9) * 8;
    if (/[.!?…]$/.test(w)) ms += 115;
    else if (/[,;:—–]$/.test(w)) ms += 55;
  }
  return Math.max(900, ms);
}

/**
 * Single persistent 3D MetallicPaint Buddy overlay (text-only mode, zero voice).
 * Glides smoothly between inline `[data-buddy-spot]` seats and the navbar perch,
 * sweeping each line continuously from faded to full dark contrast.
 */
export default function BuddyGuide() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const snap = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const headMountRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<BuddyController | null>(null);
  const outfitIdxRef = useRef<number>(-1);
  const revealRafRef = useRef<number | null>(null);
  const sequenceTimerRef = useRef<number | null>(null);
  const autoCollapseTimerRef = useRef<number | null>(null);
  const scrollIdleTimerRef = useRef<number | null>(null);
  const perchToastTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const hasScrolledRef = useRef(false);
  const activeSeatRef = useRef<string | null>(null);
  const isDockedRef = useRef(false);
  const lastMobileLineRef = useRef<string | null>(null);
  const lastMobileSectionRef = useRef<string | null>(null);
  const spokenMobileSectionsRef = useRef<Set<string>>(new Set());
  const isScrollingRef = useRef(false);

  const [perchBubblePos, setPerchBubblePos] = useState<{ top: number; right: number } | null>(null);
  const [hoverTip, setHoverTip] = useState<{
    visible: boolean;
    x: number;
    y: number;
    placeBelow: boolean;
  }>({ visible: false, x: 0, y: 0, placeBelow: false });
  const isHoveredRef = useRef(false);

  const updateHoverTipPosition = useCallback(() => {
    const wrap = wrapperRef.current;
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;

    const placeBelow = r.top < 78;
    const rawX = r.left + r.width / 2;
    const clampedX = Math.max(96, Math.min(window.innerWidth - 96, rawX));
    const y = placeBelow ? r.bottom + 10 : r.top - 10;

    setHoverTip((prev) =>
      prev.visible &&
      prev.placeBelow === placeBelow &&
      Math.abs(prev.x - clampedX) < 1 &&
      Math.abs(prev.y - y) < 1
        ? prev
        : { visible: true, x: clampedX, y, placeBelow },
    );
  }, []);

  const hideHoverTip = useCallback(() => {
    isHoveredRef.current = false;
    setHoverTip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  const clearAutoCollapse = useCallback(() => {
    if (autoCollapseTimerRef.current !== null) {
      window.clearTimeout(autoCollapseTimerRef.current);
      autoCollapseTimerRef.current = null;
    }
  }, []);

  const clearScrollIdle = useCallback(() => {
    if (scrollIdleTimerRef.current !== null) {
      window.clearTimeout(scrollIdleTimerRef.current);
      scrollIdleTimerRef.current = null;
    }
  }, []);

  const scheduleMobileCollapse = useCallback(
    (delayMs = 850) => {
      clearAutoCollapse();
      autoCollapseTimerRef.current = window.setTimeout(() => {
        autoCollapseTimerRef.current = null;
        if (getBuddySnapshot().mobileExpanded) {
          updateBuddyState({ mobileExpanded: false });
        }
      }, delayMs);
    },
    [clearAutoCollapse],
  );

  const clearLineTimers = useCallback(() => {
    if (revealRafRef.current !== null) {
      window.cancelAnimationFrame(revealRafRef.current);
      revealRafRef.current = null;
    }
    if (sequenceTimerRef.current !== null) {
      window.clearTimeout(sequenceTimerRef.current);
      sequenceTimerRef.current = null;
    }
    clearAutoCollapse();
  }, [clearAutoCollapse]);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const runSilentSweep = useCallback(
    (
      seatId: string | null,
      text: string,
      opts?: { transientPerch?: boolean; onComplete?: () => void },
    ) => {
      const ctrl = sceneRef.current;
      const durationMs = estimateRevealDurationMs(text);

      if (opts?.transientPerch || !seatId) {
        ctrl?.setTalking(true);
        if (perchToastTimerRef.current !== null) {
          window.clearTimeout(perchToastTimerRef.current);
        }
        perchToastTimerRef.current = window.setTimeout(() => {
          updateBuddyState({ perchLine: null, isTalking: false });
          ctrl?.setTalking(false);
          opts?.onComplete?.();
        }, Math.max(1600, durationMs + 350));
        return;
      }

      const startAt = performance.now();
      let lastPushAt = 0;
      const stepSweep = (now: number) => {
        const raw = Math.min(1, (now - startAt) / durationMs);
        const eased =
          raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

        if (raw >= 1 || now - lastPushAt >= 20) {
          lastPushAt = now;
          ctrl?.setReadingProgress(eased);
          updateBuddyState({
            revealProgress: eased,
            isTalking: raw < 0.96,
          });
        }

        if (raw < 1) {
          revealRafRef.current = window.requestAnimationFrame(stepSweep);
        } else {
          revealRafRef.current = null;
          ctrl?.setTalking(false);
          updateBuddyState({ revealProgress: 1, isTalking: false });
          opts?.onComplete?.();
        }
      };

      revealRafRef.current = window.requestAnimationFrame(stepSweep);
    },
    [],
  );

  const presentLine = useCallback(
    (
      seatId: string | null,
      text: string,
      expression: BuddyExpression,
      opts?: { hop?: boolean; transientPerch?: boolean; onComplete?: () => void },
    ) => {
      clearLineTimers();
      stopInworldSpeech();
      const ctrl = sceneRef.current;
      ctrl?.setExpression(expression);
      if (opts?.hop) ctrl?.hop(1);

      const voiceOn = getBuddySnapshot().voiceEnabled;

      if (opts?.transientPerch || !seatId) {
        updateBuddyState({
          expression,
          perchLine: text,
          isTalking: !voiceOn,
        });
      } else if (seatId === "__mobile__") {
        updateBuddyState({
          expression,
          mobileLine: text,
          revealProgress: 0,
          isTalking: !voiceOn,
          perchLine: null,
        });
      } else {
        updateBuddyState({
          activeSeatId: seatId,
          seatLine: text,
          expression,
          revealProgress: 0,
          isTalking: !voiceOn,
          perchLine: null,
        });
      }

      if (voiceOn) {
        ctrl?.setTalking(false);
        void streamInworldSpeech({
          text,
          speakingRate: 1.16,
          onProgress: (progress, isBuffering) => {
            const talking = !isBuffering && progress < 0.98;
            ctrl?.setTalking(talking);
            ctrl?.setReadingProgress(progress);
            if (!opts?.transientPerch && seatId) {
              updateBuddyState({
                revealProgress: progress,
                isTalking: talking,
              });
            } else {
              updateBuddyState({ isTalking: talking });
            }
          },
          onEnd: () => {
            ctrl?.setTalking(false);
            if (opts?.transientPerch || !seatId) {
              updateBuddyState({ perchLine: null, isTalking: false });
            } else {
              updateBuddyState({ revealProgress: 1, isTalking: false });
            }
            opts?.onComplete?.();
          },
          onError: () => {
            // Missing INWORLD_API_KEY or transient error — fall back cleanly to silent text sweep
            runSilentSweep(seatId, text, opts);
          },
        });
        return;
      }

      ctrl?.setTalking(true);
      runSilentSweep(seatId, text, opts);
    },
    [clearLineTimers, runSilentSweep],
  );

  // Unified mobile helper: expands navbar, plays contextual desktop message, then auto-contracts
  const openMobileBuddyForCurrentSection = useCallback(
    (isManualTap = false) => {
      if (typeof window === "undefined" || window.innerWidth >= 768) return;
      if (isScrollingRef.current && !isManualTap) return;
      if (getBuddySnapshot().mobileExpanded && !isManualTap) return;

      const sectionId = detectActiveSectionId();
      const sectionKey = sectionId ?? `route:${pathname}`;

      // Don't auto-pop again on the same section once Buddy already spoke there
      if (!isManualTap && spokenMobileSectionsRef.current.has(sectionKey)) return;

      const spec: BuddyWaypointSpec | undefined = sectionId
        ? BUDDY_WAYPOINTS[sectionId]
        : undefined;
      const pageGreeting = PAGE_GREETINGS[pathname];
      const sameSection = sectionId !== null && sectionId === lastMobileSectionRef.current;

      spokenMobileSectionsRef.current.add(sectionKey);
      updateBuddyState({ mobileExpanded: true });
      sceneRef.current?.setProp(spec?.prop ?? "none");
      sceneRef.current?.hop(1.1);

      // Play full sequence (e.g. Hero's 2-beat intro) on first visit to that section
      if (spec?.sequence && spec.sequence.length > 0 && !sameSection) {
        lastMobileSectionRef.current = sectionId;
        const seq = spec.sequence;
        const playStep = (stepIdx: number) => {
          if (!getBuddySnapshot().mobileExpanded) return;
          const beat = seq[stepIdx];
          if (!beat) return;
          const nextBeat = seq[stepIdx + 1];
          lastMobileLineRef.current = beat.line;
          presentLine("__mobile__", beat.line, beat.expression, {
            hop: stepIdx > 0,
            onComplete: nextBeat
              ? () => {
                  sequenceTimerRef.current = window.setTimeout(
                    () => playStep(stepIdx + 1),
                    beat.pauseMs ?? 320,
                  );
                }
              : () => scheduleMobileCollapse(850),
          });
        };
        playStep(0);
        return;
      }

      // Build contextual non-repeating candidate list from existing desktop config
      const pageWaypointLines: { line: string; expression: BuddyExpression }[] = [];
      if (spec) {
        if (spec.sequence && spec.sequence.length > 0) {
          for (const b of spec.sequence) {
            pageWaypointLines.push({ line: b.line, expression: b.expression });
          }
        } else {
          pageWaypointLines.push({ line: spec.line, expression: spec.expression });
        }
      }
      if (sectionId === "hero") {
        pageWaypointLines.push({ line: HERO_IDLE_LINE, expression: "skeptic" });
      }
      if (pageGreeting) {
        pageWaypointLines.push(pageGreeting);
      }
      const pageNodes = document.querySelectorAll<HTMLElement>("[data-waypoint]");
      for (const node of pageNodes) {
        const id = node.dataset.waypoint;
        const wp = id ? BUDDY_WAYPOINTS[id] : undefined;
        if (wp && !wp.sequence) {
          pageWaypointLines.push({ line: wp.line, expression: wp.expression });
        }
      }
      if (pageWaypointLines.length === 0 && BUDDY_WAYPOINTS.hero) {
        pageWaypointLines.push({
          line: BUDDY_WAYPOINTS.hero.line,
          expression: BUDDY_WAYPOINTS.hero.expression,
        });
      }

      const fresh =
        pageWaypointLines.find((c) => c.line !== lastMobileLineRef.current) ??
        pageWaypointLines[0];

      lastMobileSectionRef.current = sectionId;
      lastMobileLineRef.current = fresh.line;
      presentLine("__mobile__", fresh.line, fresh.expression, {
        hop: false,
        onComplete: () => scheduleMobileCollapse(850),
      });
    },
    [pathname, presentLine, scheduleMobileCollapse],
  );

  // Mount Three.js scene once
  useEffect(() => {
    if (!mounted || !headMountRef.current) return;
    const controller = mountBuddyScene(headMountRef.current);
    controller.setDarkMode(isDarkDocument());
    sceneRef.current = controller;
    updateBuddyState({ mounted: true });

    const themeObserver = new MutationObserver(() => {
      controller.setDarkMode(isDarkDocument());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    // Keep live cursor vector accurate even while scrolling
    let lastClientX = window.innerWidth / 2;
    let lastClientY = window.innerHeight / 2;
    const syncCursorGaze = () => {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const dx = lastClientX - (r.left + r.width / 2);
      const dy = -(lastClientY - (r.top + r.height / 2));
      // Smooth spherical falloff so Buddy locks accurately onto both near & far cursor positions
      const denom = Math.hypot(dx, dy, 240);
      controller.lookToward(dx / denom, dy / denom);
    };
    const onPointerMove = (e: PointerEvent) => {
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      syncCursorGaze();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", syncCursorGaze, { passive: true });

    return () => {
      clearLineTimers();
      clearIdleTimer();
      clearScrollIdle();
      stopInworldSpeech();
      if (perchToastTimerRef.current !== null) {
        window.clearTimeout(perchToastTimerRef.current);
      }
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", syncCursorGaze);
      controller.dispose();
      sceneRef.current = null;
    };
  }, [clearIdleTimer, clearLineTimers, clearScrollIdle, mounted]);

  // Immediately speak Buddy's visible line when user turns Arthur's voice on
  useEffect(() => {
    if (!mounted) return;
    const onVoiceEnabled = () => {
      const s = getBuddySnapshot();
      if (s.mobileExpanded && s.mobileLine) {
        presentLine("__mobile__", s.mobileLine, s.expression, {
          hop: false,
          onComplete: () => scheduleMobileCollapse(850),
        });
      } else if (activeSeatRef.current && s.seatLine) {
        presentLine(activeSeatRef.current, s.seatLine, s.expression, { hop: false });
      } else if (s.perchLine) {
        presentLine(null, s.perchLine, s.expression, { hop: false, transientPerch: true });
      } else {
        const secId = detectActiveSectionId();
        const wp = secId ? BUDDY_WAYPOINTS[secId] : BUDDY_WAYPOINTS.hero;
        if (wp) {
          presentLine(secId ?? null, wp.line, wp.expression, {
            hop: true,
            transientPerch: !secId,
          });
        }
      }
    };
    window.addEventListener("buddy:voice-enabled", onVoiceEnabled);
    return () => window.removeEventListener("buddy:voice-enabled", onVoiceEnabled);
  }, [mounted, presentLine, scheduleMobileCollapse]);

  // Reset state on route navigation & trigger contextual greeting once settled (and not scrolling)
  useEffect(() => {
    if (!mounted) return;
    activeSeatRef.current = null;
    hasScrolledRef.current = false;
    spokenMobileSectionsRef.current.clear();
    isScrollingRef.current = false;
    clearIdleTimer();
    clearScrollIdle();
    clearLineTimers();
    stopInworldSpeech();
    updateBuddyState({ mobileExpanded: false, mobileLine: null });

    const greeting = PAGE_GREETINGS[pathname];
    if (greeting) {
      updateBuddyState({ activeSeatId: null, seatLine: null, revealProgress: 0 });
      const timer = window.setTimeout(() => {
        if (window.innerWidth < 768) {
          if (!isScrollingRef.current) {
            openMobileBuddyForCurrentSection(false);
          }
          return;
        }
        if (activeSeatRef.current) return;
        presentLine(null, greeting.line, greeting.expression, {
          hop: true,
          transientPerch: true,
        });
      }, 280);
      return () => window.clearTimeout(timer);
    }

    if (pathname === "/") {
      // On mobile, wait for Hero intro to finish before auto-expanding
      if (window.innerWidth < 768) {
        const pollReady = () => {
          if (isScrollingRef.current) return;
          if (getBuddySnapshot().heroIntroReady) {
            openMobileBuddyForCurrentSection(false);
          } else {
            scrollIdleTimerRef.current = window.setTimeout(pollReady, 110);
          }
        };
        scrollIdleTimerRef.current = window.setTimeout(pollReady, 140);
      }

      // Wait for Hero GSAP animation to finish before scheduling idle nudge (desktop only)
      idleTimerRef.current = window.setTimeout(() => {
        if (window.innerWidth < 768) return;
        if (!hasScrolledRef.current && activeSeatRef.current === "hero") {
          presentLine("hero", HERO_IDLE_LINE, "skeptic", { hop: true });
        }
      }, 15000);
    } else {
      updateBuddyState({ heroIntroReady: true });
    }

    return () => {
      clearIdleTimer();
      clearScrollIdle();
    };
  }, [clearIdleTimer, clearLineTimers, clearScrollIdle, mounted, openMobileBuddyForCurrentSection, pathname, presentLine]);

  // Main flight + waypoint docking loop
  useEffect(() => {
    if (!mounted) return;

    const initialPerch = findVisiblePerch();
    const initialRect = initialPerch?.getBoundingClientRect();
    const posSpring: VecSpring = {
      x: initialRect ? initialRect.left + initialRect.width / 2 : window.innerWidth - 120,
      y: initialRect ? initialRect.top + initialRect.height / 2 : 36,
      vx: 0,
      vy: 0,
    };
    let curScale = initialRect ? Math.max(0.2, (initialRect.width / BASE_CANVAS_PX) * 1.15) : 0.24;
    let velScale = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const onScroll = () => {
      if (isHoveredRef.current) {
        hideHoverTip();
      }
      if (window.scrollY > 40) {
        hasScrolledRef.current = true;
        clearIdleTimer();
        // If user scrolls early during Hero loading, release Buddy immediately
        if (!getBuddySnapshot().heroIntroReady) {
          updateBuddyState({ heroIntroReady: true });
        }
      }

      if (window.innerWidth < 768) {
        isScrollingRef.current = true;
        clearScrollIdle();

        // Keep the expanded navbar open while Buddy is speaking so scrolling never interrupts him;
        // `scheduleMobileCollapse` automatically contracts it once Buddy finishes talking.
        if (!getBuddySnapshot().mobileExpanded) {
          // Wait until user stops scrolling before expanding with the visible section's line
          scrollIdleTimerRef.current = window.setTimeout(() => {
            isScrollingRef.current = false;
            if (
              window.location.pathname === "/" &&
              !getBuddySnapshot().heroIntroReady &&
              window.scrollY < 40
            ) {
              return;
            }
            openMobileBuddyForCurrentSection(false);
          }, 280);
        } else {
          // Track when scrolling settles without interrupting Buddy's active line
          scrollIdleTimerRef.current = window.setTimeout(() => {
            isScrollingRef.current = false;
          }, 280);
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const wrap = wrapperRef.current;
      if (!wrap) return;

      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const focusY = vh * 0.44;

      const spots = Array.from(
        document.querySelectorAll<HTMLElement>("[data-buddy-spot]"),
      );

      let bestSpot: HTMLElement | null = null;
      let bestDist = Infinity;

      const onHomeWaitingForIntro =
        window.location.pathname === "/" &&
        !getBuddySnapshot().heroIntroReady &&
        window.scrollY < 40;

      if (!onHomeWaitingForIntro) {
        for (const spot of spots) {
          const rect = spot.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (rect.bottom < 74 || rect.top > vh - 36) continue;
          const centerY = rect.top + rect.height / 2;
          const dist = Math.abs(centerY - focusY);
          if (dist < bestDist) {
            bestDist = dist;
            bestSpot = spot;
          }
        }
      }

      const mobileExpanded = vw < 768 && getBuddySnapshot().mobileExpanded;
      const mobileSpot = mobileExpanded ? findVisibleMobileSpot() : null;
      const perch = findVisiblePerch();
      let targetX = vw - 52;
      let targetY = 38;
      let targetScale = 0.24;
      let nextSeatId: string | null = null;
      let isVisible = true;

      if (mobileExpanded && mobileSpot) {
        const r = mobileSpot.getBoundingClientRect();
        targetX = r.left + r.width / 2;
        targetY = r.top + r.height / 2;
        targetScale = Math.max(0.46, (r.width / BASE_CANVAS_PX) * 1.42);
        nextSeatId = activeSeatRef.current; // preserve current seat id
        isDockedRef.current = true;
      } else if (bestSpot && bestDist < vh * 0.6) {
        const r = bestSpot.getBoundingClientRect();
        targetX = r.left + r.width / 2;
        targetY = r.top + r.height / 2;
        const spotK = Number(bestSpot.dataset.buddyScale || "1");
        targetScale = Math.max(0.4, (Math.max(r.width, r.height) / BASE_CANVAS_PX) * 1.48 * spotK);
        nextSeatId = bestSpot.dataset.buddySpot ?? null;
        isDockedRef.current = true;
      } else if (perch) {
        const r = perch.getBoundingClientRect();
        targetX = r.left + r.width / 2;
        targetY = r.top + r.height / 2;
        targetScale = Math.max(0.2, (r.width / BASE_CANVAS_PX) * 1.15);
        isDockedRef.current = false;
      } else {
        targetX = vw - 38;
        targetY = 38;
        targetScale = 0.24;
        isDockedRef.current = false;
        isVisible = vw >= 640 || spots.length === 0;
      }

      const smoothTime = isDockedRef.current ? 0.24 : 0.16;
      const scaleSmoothTime = isDockedRef.current ? 0.26 : 0.18;
      [posSpring.x, posSpring.vx] = smoothDampCoord(posSpring.x, posSpring.vx, targetX, smoothTime, dt);
      [posSpring.y, posSpring.vy] = smoothDampCoord(posSpring.y, posSpring.vy, targetY, smoothTime, dt);
      [curScale, velScale] = smoothDampCoord(curScale, velScale, targetScale, scaleSmoothTime, dt);

      sceneRef.current?.setFlightLean(
        posSpring.vx / 1400,
        posSpring.vy / 1600,
      );

      wrap.style.transform = `translate3d(${posSpring.x - BASE_CANVAS_PX / 2}px, ${posSpring.y - BASE_CANVAS_PX / 2}px, 0) scale(${curScale.toFixed(4)})`;
      wrap.style.opacity = isVisible ? "1" : "0";
      wrap.style.pointerEvents = isVisible ? "auto" : "none";

      // Trigger waypoint dialogue + expression + 3D prop on seat change (desktop only — mobile stays silent when collapsed)
      if (nextSeatId !== activeSeatRef.current) {
        activeSeatRef.current = nextSeatId;
        if (vw < 768 && !mobileExpanded) {
          const spec = nextSeatId ? BUDDY_WAYPOINTS[nextSeatId] : undefined;
          sceneRef.current?.setProp(spec?.prop ?? "none");
          if (!nextSeatId) {
            updateBuddyState({ activeSeatId: null, revealProgress: 0 });
          }
        } else if (!mobileExpanded) {
          clearLineTimers();
          if (nextSeatId) {
            const spec = BUDDY_WAYPOINTS[nextSeatId];
            sceneRef.current?.setProp(spec?.prop ?? "none");
            if (spec?.sequence && spec.sequence.length > 0) {
              const playStep = (stepIdx: number) => {
                if (activeSeatRef.current !== nextSeatId) return;
                const beat = spec.sequence?.[stepIdx];
                if (!beat) return;
                const nextBeat = spec.sequence?.[stepIdx + 1];
                presentLine(nextSeatId, beat.line, beat.expression, {
                  hop: true,
                  onComplete: nextBeat
                    ? () => {
                        sequenceTimerRef.current = window.setTimeout(
                          () => playStep(stepIdx + 1),
                          beat.pauseMs ?? 300,
                        );
                      }
                    : undefined,
                });
              };
              playStep(0);
            } else if (spec) {
              presentLine(nextSeatId, spec.line, spec.expression, { hop: true });
            }
          } else {
            sceneRef.current?.setProp("none");
            updateBuddyState({ activeSeatId: null, revealProgress: 0 });
          }
        }
      }

      if (perch && getBuddySnapshot().perchLine) {
        const pr = perch.getBoundingClientRect();
        const right = Math.max(16, vw - pr.right);
        const top = pr.bottom + 14;
        setPerchBubblePos((prev) =>
          prev && Math.abs(prev.top - top) < 2 && Math.abs(prev.right - right) < 2
            ? prev
            : { top, right },
        );
      }
      if (isHoveredRef.current) {
        updateHoverTipPosition();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [clearIdleTimer, clearLineTimers, clearScrollIdle, hideHoverTip, mounted, openMobileBuddyForCurrentSection, presentLine, updateHoverTipPosition]);

  // Tap Buddy: on mobile expand Navbar with contextual message (or cycle outfits if already open)
  const handleTapBuddy = useCallback(() => {
    hideHoverTip();
    hasScrolledRef.current = true;
    clearIdleTimer();

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && !getBuddySnapshot().mobileExpanded) {
      isScrollingRef.current = false;
      openMobileBuddyForCurrentSection(true);
      return;
    }

    const nextIdx = (outfitIdxRef.current + 1) % OUTFIT_SEQUENCE.length;
    outfitIdxRef.current = nextIdx;
    const outfitMeta = OUTFIT_SEQUENCE[nextIdx];

    // Smooth tilted-axis 360° spin that swaps outfit seamlessly mid-turn
    sceneRef.current?.spin(outfitMeta.id);
    updateBuddyState({ outfit: outfitMeta.id });

    if (isMobile && getBuddySnapshot().mobileExpanded) {
      lastMobileLineRef.current = outfitMeta.line;
      presentLine("__mobile__", outfitMeta.line, outfitMeta.expression, {
        hop: false,
        onComplete: () => scheduleMobileCollapse(850),
      });
      return;
    }

    const seatId = activeSeatRef.current;
    if (seatId && isDockedRef.current) {
      presentLine(seatId, outfitMeta.line, outfitMeta.expression, { hop: false });
    } else {
      presentLine(null, outfitMeta.line, outfitMeta.expression, {
        hop: false,
        transientPerch: true,
      });
    }
  }, [clearIdleTimer, hideHoverTip, openMobileBuddyForCurrentSection, presentLine, scheduleMobileCollapse]);

  if (!mounted) return null;

  const tipSpring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, duration: 0.3, bounce: 0.14 };

  const curOutfitIdx = OUTFIT_SEQUENCE.findIndex((o) => o.id === snap.outfit);
  const nextOutfit =
    OUTFIT_SEQUENCE[(curOutfitIdx + 1) % OUTFIT_SEQUENCE.length];

  return createPortal(
    <>
      <div
        ref={wrapperRef}
        className="buddy-float-layer"
        data-buddy=""
        style={{
          width: `${BASE_CANVAS_PX}px`,
          height: `${BASE_CANVAS_PX}px`,
        }}
      >
        <button
          type="button"
          onClick={handleTapBuddy}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            isHoveredRef.current = true;
            updateHoverTipPosition();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            hideHoverTip();
          }}
          onFocus={(e) => {
            if (!e.currentTarget.matches(":focus-visible")) return;
            isHoveredRef.current = true;
            updateHoverTipPosition();
          }}
          onBlur={hideHoverTip}
          data-buddy-toggle=""
          aria-label="Buddy, the site's guide: tap him for a change of outfit"
          className="buddy-body group cursor-pointer focus-visible:outline-none"
        >
          <span
            ref={headMountRef}
            data-buddy-head=""
            className="buddy-head is-3d block h-full w-full"
          />
        </button>
      </div>

      {/* Smooth motion hover message box replacing the native browser title tooltip */}
      <AnimatePresence>
        {hoverTip.visible && !snap.mobileExpanded && (
          <div
            key="buddy-hover-tip-anchor"
            style={{
              left: `${hoverTip.x}px`,
              top: `${hoverTip.y}px`,
            }}
            className={`pointer-events-none fixed z-[70] hidden -translate-x-1/2 md:block ${
              hoverTip.placeBelow ? "translate-y-0" : "-translate-y-full"
            }`}
          >
            <motion.div
              role="tooltip"
              initial={{
                opacity: 0,
                y: hoverTip.placeBelow ? -6 : 6,
                scale: 0.94,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: hoverTip.placeBelow ? -4 : 4,
                scale: 0.96,
              }}
              transition={tipSpring}
              style={{
                boxShadow: "var(--shadow-popover)",
                transformOrigin: hoverTip.placeBelow ? "top center" : "bottom center",
              }}
              className="relative flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] px-3 py-1.5 backdrop-blur-xl"
            >
              {/* Pointer arrow */}
              <span
                aria-hidden="true"
                className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-[var(--border-subtle)] bg-[var(--bg-popover)] ${
                  hoverTip.placeBelow
                    ? "-top-[5px] border-t border-l"
                    : "-bottom-[5px] border-r border-b"
                }`}
              />
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--google-green)]"
              />
              <span className="whitespace-nowrap text-[11.5px] font-medium tracking-[-0.01em] text-[var(--text-main)]">
                Tap Buddy for{" "}
                <span className="text-[var(--text-secondary)]">
                  {nextOutfit?.label ?? "a new look"}
                </span>
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {snap.perchLine && !snap.mobileExpanded && (
        <div
          role="status"
          aria-live="polite"
          className="buddy-perch-toast hidden md:block"
          style={
            perchBubblePos
              ? { top: `${perchBubblePos.top}px`, right: `${perchBubblePos.right}px` }
              : { top: "70px", right: "20px" }
          }
        >
          {snap.perchLine}
        </div>
      )}
    </>,
    document.body,
  );
}
