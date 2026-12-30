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
  BROKEN_VOICE_LINE,
  BUDDY_WAYPOINTS,
  HERO_IDLE_LINE,
  OUTFIT_SEQUENCE,
  PAGE_GREETINGS,
  PAUL_INTRO_LINE,
  PRELOADER_INTRO_LINE,
  SOUND_OFF_QUIPS,
  UNMUTE_QUIPS,
  type BuddyExpression,
  type BuddyWaypointSpec,
} from "./buddyConfig";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "./buddyStore";
import {
  mountBuddyScene,
  type BuddyController,
  type BuddySpeechTone,
} from "./buddyScene";

function detectSpeechTone(text: string): BuddySpeechTone {
  const lower = text.toLowerCase();
  if (/\b(hahaha|haha|hehe|hihi|lol)\b/.test(lower)) return "laugh";
  if (/\b(shh+|psst+|don't tell|secret)\b/.test(lower)) return "whisper";
  if (/\b(wink wink|didn't see that|interesting, right)\b/.test(lower)) {
    return "playful";
  }
  return "normal";
}
import { subscribeBuddyCues } from "./buddyCueBus";
import { getIntroBuddyMetrics } from "./BuddyPreloader";
import {
  prefetchInworldSpeech,
  stopInworldSpeech,
  streamInworldSpeech,
} from "@/lib/inworldTtsClient";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep01(v: number): number {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
}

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

const ROUTE_ALLOWED_WAYPOINTS: Record<string, readonly string[]> = {
  "/": ["hero", "about", "featured", "reviews"],
  "/about": ["about-banner", "design-process", "tech-experience", "milestones"],
  "/projects": ["projects-header"],
  "/contact": ["contact-form", "contact-faq"],
  "/blogs": ["blogs-header"],
};

/**
 * Detects the currently visible waypoint section on any screen width
 * by checking each `[data-waypoint]` element or its enclosing `<section>`.
 * Prefers whichever section spans the vertical focus line (45% down the viewport),
 * falling back to largest visible overlap.
 */
function detectActiveSectionId(
  includeSilent = false,
  allowedIds?: readonly string[],
): string | null {
  if (allowedIds && allowedIds.length === 0) return null;
  const allowedSet = allowedIds ? new Set(allowedIds) : null;
  const vh = window.innerHeight;
  const topBound = 68;
  const bottomBound = vh - 16;
  const focusY = topBound + (bottomBound - topBound) * 0.42;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-waypoint]"));

  let centerId: string | null = null;
  let bestId: string | null = null;
  let bestOverlap = 0;

  for (const node of nodes) {
    const id = node.dataset.waypoint;
    if (!id || !BUDDY_WAYPOINTS[id]) continue;
    if (allowedSet && !allowedSet.has(id)) continue;
    if (!includeSilent && BUDDY_WAYPOINTS[id].silent) continue;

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

    if (rect.top <= focusY && rect.bottom >= focusY) {
      centerId = id;
    }

    const visibleTop = Math.max(rect.top, topBound);
    const visibleBottom = Math.min(rect.bottom, bottomBound);
    const overlap = visibleBottom - visibleTop;

    if (overlap > 60 && overlap > bestOverlap) {
      bestOverlap = overlap;
      bestId = id;
    }
  }

  return centerId ?? bestId;
}

function isDarkDocument(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

function estimateRevealDurationMs(text: string): number {
  const words = text.split(/\s+/).filter(Boolean);
  // Natural, unhurried cadence with clear breaths at punctuation
  let ms = 220;
  for (const w of words) {
    ms += 150 + Math.min(w.length, 9) * 11;
    if (/[.!?…]$/.test(w)) ms += 240;
    else if (/[,;:—–]$/.test(w)) ms += 120;
  }
  return Math.max(1100, ms);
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
  const spokenDesktopSeatsRef = useRef<Set<string>>(new Set());
  const spokenCueKeysRef = useRef<Set<string>>(new Set());
  const mobileNavDelayTimerRef = useRef<number | null>(null);
  const gazeTargetRef = useRef<{ selector: string; until: number } | null>(null);
  const introFlightProgressRef = useRef(0);
  const introFlightActiveRef = useRef(false);
  const heroRevealFiredRef = useRef(false);
  const mobileIntroExpandedRef = useRef(false);
  const introExprSwitchedRef = useRef(false);
  const introCaptionRef = useRef<HTMLParagraphElement | null>(null);
  const introPrevPosRef = useRef<{ x: number; y: number } | null>(null);
  const navSpeakUnlockAtRef = useRef(0);
  const navScrollIgnoreUntilRef = useRef(0);
  const lastMobileScrollYRef = useRef(0);
  const isScrollingRef = useRef(false);
  const prevPathnameRef = useRef<string>(pathname);
  const brokenVoiceActiveRef = useRef(false);
  const brokenVoicePopOutRef = useRef(false);
  const brokenVoiceTimerRef = useRef<number | null>(null);
  const brokenVoiceReleaseTimerRef = useRef<number | null>(null);
  const soundOffQuipIdxRef = useRef(0);
  const unmuteQuipIdxRef = useRef(0);
  const unmuteGreetingActiveRef = useRef(false);

  const clearBrokenVoiceTimers = useCallback(() => {
    if (brokenVoiceTimerRef.current !== null) {
      window.clearTimeout(brokenVoiceTimerRef.current);
      brokenVoiceTimerRef.current = null;
    }
    if (brokenVoiceReleaseTimerRef.current !== null) {
      window.clearTimeout(brokenVoiceReleaseTimerRef.current);
      brokenVoiceReleaseTimerRef.current = null;
    }
  }, []);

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

  const clearMobileNavDelay = useCallback(() => {
    if (mobileNavDelayTimerRef.current !== null) {
      window.clearTimeout(mobileNavDelayTimerRef.current);
      mobileNavDelayTimerRef.current = null;
    }
  }, []);

  const handleIntroProgress = useCallback((seatId: string | null, progress: number) => {
    if (seatId === "__preloader__") {
      introFlightProgressRef.current = clamp01(progress);
      if (!heroRevealFiredRef.current && progress >= 0.06) {
        heroRevealFiredRef.current = true;
        const shouldExpandMobile =
          typeof window !== "undefined" && window.innerWidth < 768;
        if (shouldExpandMobile && !mobileIntroExpandedRef.current) {
          mobileIntroExpandedRef.current = true;
          lastMobileLineRef.current = PRELOADER_INTRO_LINE;
          lastMobileSectionRef.current = "hero";
          updateBuddyState({
            heroRevealStarted: true,
            mobileExpanded: true,
            mobileLine: PRELOADER_INTRO_LINE,
          });
        } else {
          updateBuddyState({ heroRevealStarted: true });
        }
      }
      if (!introExprSwitchedRef.current && progress >= 0.58) {
        introExprSwitchedRef.current = true;
        sceneRef.current?.setExpression("wink");
      }
      return;
    }

    if (seatId === "hero" && progress >= 0.58) {
      sceneRef.current?.setExpression("wink");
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
          handleIntroProgress(seatId, eased);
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
          handleIntroProgress(seatId, 1);
          ctrl?.setTalking(false);
          ctrl?.setSpeechTone("normal");
          updateBuddyState({ revealProgress: 1, isTalking: false });
          opts?.onComplete?.();
        }
      };

      revealRafRef.current = window.requestAnimationFrame(stepSweep);
    },
    [handleIntroProgress],
  );

  const presentLine = useCallback(
    (
      seatId: string | null,
      text: string,
      expression: BuddyExpression,
      opts?: {
        hop?: boolean;
        transientPerch?: boolean;
        gazeSelector?: string;
        gazeDurationMs?: number;
        onComplete?: () => void;
      },
    ) => {
      clearLineTimers();
      stopInworldSpeech();
      const ctrl = sceneRef.current;
      ctrl?.setExpression(expression);
      ctrl?.setSpeechTone(detectSpeechTone(text));
      if (opts?.hop) ctrl?.hop(1);
      if (opts?.gazeSelector) {
        gazeTargetRef.current = {
          selector: opts.gazeSelector,
          until: performance.now() + (opts.gazeDurationMs ?? 2400),
        };
      }

      const voiceOn = getBuddySnapshot().voiceEnabled;

      if (opts?.transientPerch || !seatId) {
        updateBuddyState({
          expression,
          perchLine: text,
          isTalking: !voiceOn,
        });
      } else if (seatId === "__preloader__") {
        updateBuddyState({
          expression,
          preloaderLine: text,
          revealProgress: 0,
          isTalking: !voiceOn,
          perchLine: null,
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
          speakingRate: 1.0,
          onProgress: (progress, isBuffering) => {
            const talking = !isBuffering && progress < 0.98;
            handleIntroProgress(seatId, progress);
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
            handleIntroProgress(seatId, 1);
            ctrl?.setTalking(false);
            ctrl?.setSpeechTone("normal");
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
    [clearLineTimers, handleIntroProgress, runSilentSweep],
  );

  // Unified mobile helper: inspects the actual opened section, stays silent on
  // scrolling or silent sections, and speaks that exact section's line once settled.
  const openMobileBuddyForCurrentSection = useCallback(
    (isManualTap = false) => {
      if (typeof window === "undefined" || window.innerWidth >= 768) return;
      if (!getBuddySnapshot().voiceEnabled) return;
      if (isScrollingRef.current && !isManualTap) return;
      if (getBuddySnapshot().mobileExpanded && !isManualTap) return;
      if (getBuddySnapshot().isTalking && !isManualTap) return;

      const currentPath = window.location.pathname;
      const allowedWaypoints = ROUTE_ALLOWED_WAYPOINTS[currentPath] ?? [];

      // Include silent sections (e.g. About Me) so we never misidentify them as a neighbor section,
      // and restrict to waypoints belonging strictly to the active route.
      const detectedSectionId = detectActiveSectionId(true, allowedWaypoints);
      const detectedSpec: BuddyWaypointSpec | undefined = detectedSectionId
        ? BUDDY_WAYPOINTS[detectedSectionId]
        : undefined;

      // Never auto-speak in silent sections (e.g. About Me)
      if (detectedSpec?.silent && !isManualTap) return;

      const sectionId = detectedSpec?.silent ? null : detectedSectionId;
      const spec: BuddyWaypointSpec | undefined = sectionId
        ? BUDDY_WAYPOINTS[sectionId]
        : undefined;
      const sectionKey = sectionId ?? `route:${currentPath}`;

      // Don't auto-pop again on the same section once Buddy already spoke there
      if (!isManualTap && spokenMobileSectionsRef.current.has(sectionKey)) return;

      const pageGreeting = PAGE_GREETINGS[currentPath];
      // On auto-trigger with no matching section waypoint, only speak the route greeting (never a random section's line)
      if (!isManualTap && !spec && !pageGreeting) return;

      const sameSection = sectionId !== null && sectionId === lastMobileSectionRef.current;

      spokenMobileSectionsRef.current.add(sectionKey);
      updateBuddyState({ mobileExpanded: true });
      sceneRef.current?.setProp(spec?.prop ?? "none");
      sceneRef.current?.hop(1.1);

      // Play full sequence (e.g. Hero's intro) on first visit to that section
      if (spec?.sequence && spec.sequence.length > 0 && !sameSection) {
        lastMobileSectionRef.current = sectionId;
        const seq = spec.sequence;
        const playStep = (stepIdx: number) => {
          // Do not abort an already-playing sequence just because the user started scrolling
          if (!getBuddySnapshot().mobileExpanded) return;
          const beat = seq[stepIdx];
          if (!beat) return;
          const nextBeat = seq[stepIdx + 1];
          lastMobileLineRef.current = beat.line;
          presentLine("__mobile__", beat.line, beat.expression, {
            hop: stepIdx > 0,
            gazeSelector: beat.gazeSelector,
            gazeDurationMs: beat.gazeDurationMs,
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

      // Speak the exact opened section's line automatically
      if (!isManualTap) {
        const line = spec?.line ?? pageGreeting?.line;
        const expression = spec?.expression ?? pageGreeting?.expression ?? "happy";
        if (!line) return;
        lastMobileSectionRef.current = sectionId;
        lastMobileLineRef.current = line;
        presentLine("__mobile__", line, expression, {
          hop: false,
          onComplete: () => scheduleMobileCollapse(850),
        });
        return;
      }

      // Manual tap: build contextual non-repeating candidate list for this page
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
    [presentLine, scheduleMobileCollapse],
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
      // Yield to real-time animation gaze cues while active (e.g., watching "Hey, It's me Paul")
      if (gazeTargetRef.current && performance.now() < gazeTargetRef.current.until) {
        return;
      }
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
      clearBrokenVoiceTimers();
      clearIdleTimer();
      clearScrollIdle();
      clearMobileNavDelay();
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
  }, [clearBrokenVoiceTimers, clearIdleTimer, clearLineTimers, clearMobileNavDelay, clearScrollIdle, mounted]);

  // Keep Buddy quietly seated in the navbar whenever sound is OFF (and clean up pop-out if turned back ON)
  useEffect(() => {
    if (!mounted) return;
    if (!snap.preloaderDone || snap.preloaderActive) return;

    if (!snap.voiceEnabled) {
      unmuteGreetingActiveRef.current = false;
      if (!brokenVoiceActiveRef.current) {
        clearLineTimers();
        clearIdleTimer();
        clearMobileNavDelay();
        stopInworldSpeech();
        activeSeatRef.current = null;
        isDockedRef.current = false;
        sceneRef.current?.setTalking(false);
        sceneRef.current?.setSpeechTone("normal");
        sceneRef.current?.setProp("none");
        sceneRef.current?.setExpression("happy");
        updateBuddyState({
          activeSeatId: null,
          revealProgress: 0,
          isTalking: false,
          mobileExpanded: false,
          perchLine: null,
        });
      }
    } else if (
      !unmuteGreetingActiveRef.current &&
      (brokenVoiceActiveRef.current || brokenVoicePopOutRef.current)
    ) {
      clearBrokenVoiceTimers();
      brokenVoiceActiveRef.current = false;
      brokenVoicePopOutRef.current = false;
      sceneRef.current?.setSpeechTone("normal");
      updateBuddyState({ perchLine: null, mobileExpanded: false });
    }
  }, [
    clearBrokenVoiceTimers,
    clearIdleTimer,
    clearLineTimers,
    clearMobileNavDelay,
    mounted,
    snap.preloaderActive,
    snap.preloaderDone,
    snap.voiceEnabled,
  ]);

  // Continuous single-take preloader handoff: Buddy starts speaking ONCE at screen center,
  // smoothly flies right while the backdrop fades out & Hero reveals behind him, and never
  // restarts or interrupts his voice playback during movement.
  useEffect(() => {
    if (!mounted || snap.preloaderPhase !== "intro-flight") return;
    if (introFlightActiveRef.current) return;

    introFlightActiveRef.current = true;
    introFlightProgressRef.current = 0;
    heroRevealFiredRef.current = false;
    mobileIntroExpandedRef.current = false;
    introExprSwitchedRef.current = false;
    introPrevPosRef.current = null;

    // Pre-mark hero so landing inside the hero seat never replays or chops off this intro
    spokenDesktopSeatsRef.current.add("hero");
    spokenMobileSectionsRef.current.add("hero");

    const ctrl = sceneRef.current;
    ctrl?.setProp("none");
    ctrl?.lookToward(0, 0);

    // When sound is OFF (or free-tier limit exhausted), glide quietly straight to the navbar perch
    // without speaking or running automatic talking animations.
    if (!getBuddySnapshot().voiceEnabled) {
      introFlightActiveRef.current = false;
      const backdrop = document.querySelector<HTMLElement>(
        "[data-buddy-preloader-backdrop]",
      );
      if (backdrop) backdrop.style.opacity = "0";
      if (wrapperRef.current) wrapperRef.current.style.zIndex = "";
      activeSeatRef.current = null;
      isDockedRef.current = false;
      ctrl?.setTalking(false);
      ctrl?.setSpeechTone("normal");
      ctrl?.setExpression("happy");
      updateBuddyState({
        preloaderActive: false,
        preloaderPhase: "done",
        preloaderLine: null,
        preloaderDone: true,
        heroRevealStarted: true,
        heroIntroReady: true,
        activeSeatId: null,
        seatLine: null,
        revealProgress: 0,
        isTalking: false,
        mobileExpanded: false,
      });
      window.dispatchEvent(new Event("buddy:preloader-flight-done"));
      return;
    }

    presentLine("__preloader__", PRELOADER_INTRO_LINE, "surprised", {
      hop: true,
      onComplete: () => {
        const settleId = window.setTimeout(() => {
          introFlightActiveRef.current = false;
          const backdrop = document.querySelector<HTMLElement>(
            "[data-buddy-preloader-backdrop]",
          );
          if (backdrop) backdrop.style.opacity = "0";

          const hasHeroSpot = !!document.querySelector<HTMLElement>(
            '[data-buddy-spot="hero"]',
          );
          activeSeatRef.current = hasHeroSpot ? "hero" : null;
          if (wrapperRef.current) wrapperRef.current.style.zIndex = "";

          const isMobileNow = window.innerWidth < 768;

          updateBuddyState({
            preloaderActive: false,
            preloaderPhase: "done",
            preloaderLine: null,
            preloaderDone: true,
            heroRevealStarted: true,
            heroIntroReady: true,
            activeSeatId: activeSeatRef.current,
            seatLine: PRELOADER_INTRO_LINE,
            revealProgress: 1,
            isTalking: false,
            // On mobile, smoothly contract the navbar right after the first intro finishes
            ...(isMobileNow ? { mobileExpanded: false } : {}),
          });
          window.dispatchEvent(new Event("buddy:preloader-flight-done"));

          // Chain Paul's introduction ONLY after Buddy's first intro completely finishes:
          // - Desktop: brief 220ms breath
          // - Mobile: contract navbar, pause 2000ms, then expand again for Paul's intro
          const paulDelayMs = isMobileNow ? 2000 : 220;
          const paulTimer = window.setTimeout(() => {
            if (window.innerWidth >= 768) {
              if (getBuddySnapshot().voiceEnabled) {
                // Warm up visible Home sections so desktop scroll-reading starts instantly
                if (BUDDY_WAYPOINTS.featured?.line) {
                  void prefetchInworldSpeech(BUDDY_WAYPOINTS.featured.line);
                }
                if (BUDDY_WAYPOINTS.reviews?.line) {
                  void prefetchInworldSpeech(BUDDY_WAYPOINTS.reviews.line);
                }
              }
              if (!hasHeroSpot || activeSeatRef.current !== "hero") return;
              presentLine("hero", PAUL_INTRO_LINE, "surprised", {
                hop: true,
                gazeSelector: ".hero-availability",
                gazeDurationMs: 4600,
              });
            } else if (!isScrollingRef.current && window.location.pathname === "/") {
              updateBuddyState({ mobileExpanded: true });
              lastMobileLineRef.current = PAUL_INTRO_LINE;
              lastMobileSectionRef.current = "hero";
              presentLine("__mobile__", PAUL_INTRO_LINE, "surprised", {
                hop: true,
                gazeSelector: ".hero-availability",
                gazeDurationMs: 4200,
                onComplete: () => scheduleMobileCollapse(850),
              });
            }
          }, paulDelayMs);
          sequenceTimerRef.current = paulTimer;
        }, 160);
        sequenceTimerRef.current = settleId;
      },
    });
  }, [mounted, presentLine, scheduleMobileCollapse, snap.preloaderPhase]);

  // Listen to real-time animation cues emitted by Hero, Featured, Reviews, etc.
  useEffect(() => {
    if (!mounted) return;
    return subscribeBuddyCues((cue) => {
      const s = getBuddySnapshot();
      if (s.preloaderPhase === "card" || s.preloaderPhase === "morph") return;
      // Stay completely quiet when sound is off
      if (!s.voiceEnabled) return;

      if (cue.type === "clear-gaze") {
        gazeTargetRef.current = null;
        return;
      }

      if (cue.type === "gaze") {
        gazeTargetRef.current = {
          selector: cue.selector,
          until: performance.now() + (cue.durationMs ?? 2400),
        };
        if (cue.expression && !s.isTalking && !introFlightActiveRef.current) {
          sceneRef.current?.setExpression(cue.expression);
        }
        if (cue.hop && !s.isTalking && !introFlightActiveRef.current) {
          sceneRef.current?.hop(0.95);
        }
        return;
      }

      if (cue.type === "react") {
        if (introFlightActiveRef.current) return;
        const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
        if (isMobile) {
          updateBuddyState({ mobileExpanded: true });
          lastMobileLineRef.current = cue.line;
          presentLine("__mobile__", cue.line, cue.expression, {
            hop: cue.hop ?? true,
            onComplete: () => scheduleMobileCollapse(850),
          });
          return;
        }
        const seatId = activeSeatRef.current;
        if (seatId && isDockedRef.current) {
          presentLine(seatId, cue.line, cue.expression, {
            hop: cue.hop ?? true,
          });
        } else {
          presentLine(null, cue.line, cue.expression, {
            hop: cue.hop ?? true,
            transientPerch: true,
          });
        }
        return;
      }

      if (cue.type === "speak") {
        if (introFlightActiveRef.current) return;
        if (performance.now() < navSpeakUnlockAtRef.current) return;
        const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
        // On mobile, never speak while the user is actively scrolling
        if (isMobile && isScrollingRef.current) return;
        if (cue.onceKey && spokenCueKeysRef.current.has(cue.onceKey)) return;
        if (cue.onceKey) spokenCueKeysRef.current.add(cue.onceKey);
        spokenDesktopSeatsRef.current.add(cue.seatId);
        if (isMobile) {
          updateBuddyState({ mobileExpanded: true });
          lastMobileLineRef.current = cue.line;
          lastMobileSectionRef.current = cue.seatId;
          presentLine("__mobile__", cue.line, cue.expression, {
            hop: cue.hop ?? true,
            gazeSelector: cue.gazeSelector,
            gazeDurationMs: cue.gazeDurationMs,
            onComplete: () => scheduleMobileCollapse(850),
          });
          return;
        }
        presentLine(cue.seatId, cue.line, cue.expression, {
          hop: cue.hop ?? true,
          gazeSelector: cue.gazeSelector,
          gazeDurationMs: cue.gazeDurationMs,
        });
      }
    });
  }, [mounted, presentLine, scheduleMobileCollapse]);

  // Greet humorously whenever the user unmutes Buddy from the website's sound toggle (never the preloader)
  useEffect(() => {
    if (!mounted) return;
    const onVoiceEnabled = () => {
      const s = getBuddySnapshot();
      if (s.preloaderActive || !s.preloaderDone || !s.voiceEnabled) return;

      // Clear any active sound-off / broken-voice pop-out so our thank-you line isn't wiped on the next render
      clearBrokenVoiceTimers();
      brokenVoiceActiveRef.current = false;
      brokenVoicePopOutRef.current = false;
      unmuteGreetingActiveRef.current = true;

      const idx = unmuteQuipIdxRef.current;
      unmuteQuipIdxRef.current = (idx + 1) % UNMUTE_QUIPS.length;
      const quip = UNMUTE_QUIPS[idx];
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

      if (isMobile) {
        updateBuddyState({ mobileExpanded: true, perchLine: null });
        lastMobileLineRef.current = quip.line;
        presentLine("__mobile__", quip.line, quip.expression, {
          hop: true,
          onComplete: () => {
            unmuteGreetingActiveRef.current = false;
            scheduleMobileCollapse(850);
          },
        });
        return;
      }

      // Dock to the visible desktop section seat (if any) and speak the thank-you line uninterrupted
      const secId = detectActiveSectionId();
      const targetSeatId =
        secId && !BUDDY_WAYPOINTS[secId]?.silent ? secId : activeSeatRef.current;

      if (targetSeatId) {
        activeSeatRef.current = targetSeatId;
        isDockedRef.current = true;
        presentLine(targetSeatId, quip.line, quip.expression, {
          hop: true,
          onComplete: () => {
            unmuteGreetingActiveRef.current = false;
          },
        });
      } else {
        presentLine(null, quip.line, quip.expression, {
          hop: true,
          transientPerch: true,
          onComplete: () => {
            unmuteGreetingActiveRef.current = false;
          },
        });
      }
    };
    window.addEventListener("buddy:voice-enabled", onVoiceEnabled);
    return () => window.removeEventListener("buddy:voice-enabled", onVoiceEnabled);
  }, [clearBrokenVoiceTimers, mounted, presentLine, scheduleMobileCollapse]);

  // Reset state strictly on actual route navigation (never during preloader -> Hero handoff!)
  // Waits 2000ms after navigating between pages before starting Buddy's speech (cancelled on fast re-nav).
  useEffect(() => {
    if (!mounted) return;
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    if (introFlightActiveRef.current) return;

    navSpeakUnlockAtRef.current = performance.now() + 2000;
    navScrollIgnoreUntilRef.current = performance.now() + 350;
    lastMobileScrollYRef.current = window.scrollY;
    activeSeatRef.current = null;
    lastMobileSectionRef.current = null;
    lastMobileLineRef.current = null;
    hasScrolledRef.current = false;
    spokenMobileSectionsRef.current.clear();
    spokenDesktopSeatsRef.current.clear();
    spokenCueKeysRef.current.clear();
    gazeTargetRef.current = null;
    isScrollingRef.current = false;
    clearIdleTimer();
    clearScrollIdle();
    clearMobileNavDelay();
    clearBrokenVoiceTimers();
    clearLineTimers();
    if (perchToastTimerRef.current !== null) {
      window.clearTimeout(perchToastTimerRef.current);
      perchToastTimerRef.current = null;
    }
    brokenVoiceActiveRef.current = false;
    brokenVoicePopOutRef.current = false;
    unmuteGreetingActiveRef.current = false;
    stopInworldSpeech();
    sceneRef.current?.setTalking(false);
    sceneRef.current?.setSpeechTone("normal");
    updateBuddyState({
      mobileExpanded: false,
      mobileLine: null,
      perchLine: null,
      isTalking: false,
    });

    const isMobileViewport = window.innerWidth < 768;
    const greeting = PAGE_GREETINGS[pathname];
    const voiceEnabledNow = getBuddySnapshot().voiceEnabled;

    if (!voiceEnabledNow) {
      updateBuddyState({
        activeSeatId: null,
        seatLine: null,
        revealProgress: 0,
        heroIntroReady: true,
      });
      return;
    }

    if (greeting) {
      updateBuddyState({ activeSeatId: null, seatLine: null, revealProgress: 0 });
      if (isMobileViewport) {
        const targetPath = pathname;
        mobileNavDelayTimerRef.current = window.setTimeout(() => {
          mobileNavDelayTimerRef.current = null;
          if (window.location.pathname !== targetPath) return;
          if (isScrollingRef.current) return;
          if (getBuddySnapshot().mobileExpanded || getBuddySnapshot().isTalking) return;
          if (!getBuddySnapshot().voiceEnabled) return;
          if (window.scrollY < 40) {
            const topSection = ROUTE_ALLOWED_WAYPOINTS[targetPath]?.[0];
            if (topSection) spokenMobileSectionsRef.current.add(topSection);
            spokenMobileSectionsRef.current.add(`route:${targetPath}`);
            lastMobileSectionRef.current = topSection ?? null;
            lastMobileLineRef.current = greeting.line;
            sceneRef.current?.setProp("none");
            sceneRef.current?.hop(1.1);
            updateBuddyState({ mobileExpanded: true, perchLine: null });
            presentLine("__mobile__", greeting.line, greeting.expression, {
              hop: false,
              gazeSelector: greeting.gazeSelector,
              gazeDurationMs: greeting.gazeDurationMs,
              onComplete: () => scheduleMobileCollapse(850),
            });
            return;
          }
          openMobileBuddyForCurrentSection(false);
        }, 2000);
        return () => clearMobileNavDelay();
      }

      const timer = window.setTimeout(() => {
        if (activeSeatRef.current) return;
        presentLine(null, greeting.line, greeting.expression, {
          hop: true,
          transientPerch: true,
          gazeSelector: greeting.gazeSelector,
          gazeDurationMs: greeting.gazeDurationMs,
        });
      }, 2000);
      return () => window.clearTimeout(timer);
    }

    if (pathname === "/") {
      if (isMobileViewport) {
        const pollReady = () => {
          if (window.location.pathname !== "/") return;
          if (isScrollingRef.current) return;
          if (getBuddySnapshot().mobileExpanded || getBuddySnapshot().isTalking) return;
          if (getBuddySnapshot().heroIntroReady) {
            openMobileBuddyForCurrentSection(false);
          } else {
            mobileNavDelayTimerRef.current = window.setTimeout(pollReady, 110);
          }
        };
        mobileNavDelayTimerRef.current = window.setTimeout(pollReady, 2000);
      }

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
      clearMobileNavDelay();
    };
  }, [
    clearBrokenVoiceTimers,
    clearIdleTimer,
    clearLineTimers,
    clearMobileNavDelay,
    clearScrollIdle,
    mounted,
    openMobileBuddyForCurrentSection,
    pathname,
    presentLine,
    scheduleMobileCollapse,
  ]);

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
    lastMobileScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const s = getBuddySnapshot();
      if (s.preloaderActive || !s.preloaderDone) return;

      if (isHoveredRef.current) {
        hideHoverTip();
      }
      if (window.scrollY > 40) {
        hasScrolledRef.current = true;
        clearIdleTimer();
        // If user scrolls early during Hero loading, release Buddy immediately
        if (!s.heroIntroReady) {
          updateBuddyState({ heroIntroReady: true });
        }
      }

      if (window.innerWidth < 768) {
        if (!getBuddySnapshot().voiceEnabled) return;
        const currentY = window.scrollY;
        // Ignore programmatic scroll-to-top triggered by route navigation
        if (performance.now() < navScrollIgnoreUntilRef.current && currentY <= 4) {
          lastMobileScrollYRef.current = currentY;
          return;
        }
        // Ignore sub-4px rubber-band jitter or tap layout nudges
        if (Math.abs(currentY - lastMobileScrollYRef.current) < 4) return;
        lastMobileScrollYRef.current = currentY;

        isScrollingRef.current = true;
        clearScrollIdle();

        // Keep Buddy talking if he is already saying something; never cut him off on scroll.
        // Wait until scrolling completely settles before checking for a new section.
        scrollIdleTimerRef.current = window.setTimeout(() => {
          isScrollingRef.current = false;
          if (performance.now() < navSpeakUnlockAtRef.current) return;
          if (getBuddySnapshot().mobileExpanded || getBuddySnapshot().isTalking) return;
          if (
            window.location.pathname === "/" &&
            !getBuddySnapshot().heroIntroReady &&
            window.scrollY < 40
          ) {
            return;
          }
          openMobileBuddyForCurrentSection(false);
        }, 650);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const wrap = wrapperRef.current;
      if (!wrap) return;

      const curSnap = getBuddySnapshot();
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      if (
        curSnap.preloaderPhase === "idle" ||
        curSnap.preloaderPhase === "card" ||
        curSnap.preloaderPhase === "morph"
      ) {
        // Pixel-exact lock behind the morphing liquid glass card center & sphere diameter
        const { buddyScale } = getIntroBuddyMetrics(vw);
        posSpring.x = vw / 2;
        posSpring.y = vh / 2;
        posSpring.vx = 0;
        posSpring.vy = 0;
        curScale = buddyScale;
        velScale = 0;
        wrap.style.zIndex = "124";
        wrap.style.transform = `translate3d(${posSpring.x - BASE_CANVAS_PX / 2}px, ${posSpring.y - BASE_CANVAS_PX / 2}px, 0) scale(${curScale.toFixed(4)})`;
        wrap.style.opacity = "0";
        wrap.style.pointerEvents = "none";
        return;
      }

      if (curSnap.preloaderPhase === "intro-flight") {
        const p = introFlightProgressRef.current;
        const { buddyScale: startScale } = getIntroBuddyMetrics(vw);
        const startX = vw / 2;
        const startY = vh / 2;

        // Live-measure final resting spot:
        // - Desktop: Hero right-side `[data-buddy-spot="hero"]`
        // - Mobile: expanded Navbar left showcase seat `[data-buddy-mobile-spot]`
        const heroSpot = document.querySelector<HTMLElement>('[data-buddy-spot="hero"]');
        const mobileSpotEl = vw < 768 ? findVisibleMobileSpot() : null;
        const perchEl = findVisiblePerch();
        let endX = vw - 52;
        let endY = 38;
        let endScale = 0.24;

        if (vw < 768) {
          if (mobileSpotEl) {
            const mr = mobileSpotEl.getBoundingClientRect();
            endX = mr.left + mr.width / 2;
            endY = mr.top + mr.height / 2;
            endScale = Math.max(0.46, (mr.width / BASE_CANVAS_PX) * 1.42);
          } else {
            // Exact geometric fallback while the mobile navbar accordion is still unfolding on frame 1
            endX = 12 + 20 + 37;
            endY = 12 + 48 + 8 + 37;
            endScale = Math.max(0.46, (74 / BASE_CANVAS_PX) * 1.42);
          }
        } else if (heroSpot) {
          const hr = heroSpot.getBoundingClientRect();
          if (hr.width > 0 && hr.height > 0) {
            const spotK = Number(heroSpot.dataset.buddyScale || "1");
            endX = hr.left + hr.width / 2;
            endY = hr.top + hr.height / 2;
            endScale = Math.max(
              0.4,
              (Math.max(hr.width, hr.height) / BASE_CANVAS_PX) * 1.48 * spotK,
            );
          }
        } else if (perchEl) {
          const pr = perchEl.getBoundingClientRect();
          endX = pr.left + pr.width / 2;
          endY = pr.top + pr.height / 2;
          endScale = Math.max(0.2, (pr.width / BASE_CANVAS_PX) * 1.15);
        }

        // Fast, fluid continuous motion synced directly to voice progress (0.08 -> 0.44)
        const moveRaw = clamp01((p - 0.08) / 0.36);
        const moveT =
          moveRaw < 0.5
            ? 4 * moveRaw * moveRaw * moveRaw
            : 1 - Math.pow(-2 * moveRaw + 2, 3) / 2;

        const nextX = startX + (endX - startX) * moveT;
        const nextY = startY + (endY - startY) * moveT;
        const nextScale = startScale + (endScale - startScale) * moveT;

        const prev = introPrevPosRef.current ?? { x: nextX, y: nextY };
        const vx = (nextX - prev.x) / Math.max(0.008, dt);
        const vy = (nextY - prev.y) / Math.max(0.008, dt);
        introPrevPosRef.current = { x: nextX, y: nextY };

        posSpring.x = nextX;
        posSpring.y = nextY;
        posSpring.vx = vx;
        posSpring.vy = vy;
        curScale = nextScale;
        velScale = 0;

        sceneRef.current?.setFlightLean(
          Math.max(-1, Math.min(1, vx / 1200)),
          Math.max(-1, Math.min(1, vy / 1400)),
        );

        // Simultaneously fade out the preloader backdrop to reveal the live Hero underneath
        const backdrop = document.querySelector<HTMLElement>(
          "[data-buddy-preloader-backdrop]",
        );
        if (backdrop) {
          const fadeT = smoothstep01((p - 0.06) / 0.34);
          backdrop.style.opacity = String(Number((1 - fadeT).toFixed(3)));
        }

        // Glance naturally toward "Hey, It's me Paul" while flying past it
        if (p >= 0.16 && p <= 0.85) {
          const paulEl = document.querySelector<HTMLElement>(".hero-availability");
          if (paulEl) {
            const tr = paulEl.getBoundingClientRect();
            if (tr.width > 0 && tr.height > 0) {
              const dx = tr.left + tr.width * 0.5 - nextX;
              const dy = -(tr.top + tr.height * 0.5 - nextY);
              const denom = Math.hypot(dx, dy, 200);
              sceneRef.current?.lookToward(dx / denom, dy / denom);
            }
          }
        }

        // Keep Buddy crisp & uninterrupted above the fading backdrop
        wrap.style.zIndex = "124";
        wrap.style.transform = `translate3d(${nextX - BASE_CANVAS_PX / 2}px, ${nextY - BASE_CANVAS_PX / 2}px, 0) scale(${nextScale.toFixed(4)})`;
        wrap.style.opacity = "1";
        wrap.style.pointerEvents = "none";

        // Smoothly glide caption from BELOW Buddy -> LEFT BESIDE Buddy in exact lockstep with moveT
        const cap = introCaptionRef.current;
        if (cap) {
          const sphereRadiusPx = (BASE_CANVAS_PX * 0.6 * nextScale) / 2;
          const isWide = vw >= 768;

          if (isWide) {
            const startCapX = nextX;
            const startCapY = Math.min(vh - 76, nextY + sphereRadiusPx + 22);
            const endCapX = Math.max(240, nextX - sphereRadiusPx - 18);
            const endCapY = nextY;

            const capX = startCapX + (endCapX - startCapX) * moveT;
            const capY = startCapY + (endCapY - startCapY) * moveT;
            const shiftX = -50 - 50 * moveT; // -50% (centered below) -> -100% (left beside)
            const shiftY = -50 * moveT; // 0% (top-aligned below) -> -50% (vertically centered beside)

            cap.style.textAlign = moveT > 0.45 ? "right" : "center";
            cap.style.paddingRight = `${(0.85 * moveT).toFixed(3)}rem`;
            cap.style.borderRight = `1.5px solid color-mix(in srgb, var(--border-light) ${Math.round(85 * moveT)}%, transparent)`;
            cap.style.transform = `translate3d(${capX}px, ${capY}px, 0) translate(${shiftX.toFixed(1)}%, ${shiftY.toFixed(1)}%)`;
            cap.style.opacity = "1";
          } else {
            // Mobile: show centered below Buddy at start, then cross-fade cleanly into the expanded Navbar text
            const halfCap = Math.min(150, vw * 0.44);
            const capX = Math.max(halfCap + 12, Math.min(vw - halfCap - 12, nextX));
            const capY = Math.max(
              76,
              Math.min(vh - 88, nextY + sphereRadiusPx + 18),
            );
            cap.style.textAlign = "center";
            cap.style.paddingRight = "0px";
            cap.style.borderRight = "none";
            cap.style.transform = `translate3d(${capX}px, ${capY}px, 0) translate(-50%, 0%)`;
            cap.style.opacity = String(
              Number((1 - smoothstep01((moveT - 0.1) / 0.32)).toFixed(3)),
            );
          }
        }
        return;
      }

      if (wrap.style.zIndex) {
        wrap.style.zIndex = "";
      }

      if (curSnap.preloaderActive || !curSnap.preloaderDone) {
        wrap.style.opacity = "0";
        wrap.style.pointerEvents = "none";
        return;
      }

      const focusY = vh * 0.44;

      const spots = Array.from(
        document.querySelectorAll<HTMLElement>("[data-buddy-spot]"),
      );

      let bestSpot: HTMLElement | null = null;
      let bestDist = Infinity;
      let activeSpotDist = Infinity;
      let activeSpotEl: HTMLElement | null = null;

      const onHomeWaitingForIntro =
        window.location.pathname === "/" &&
        !getBuddySnapshot().heroIntroReady &&
        window.scrollY < 40;
      const allowSectionDock = curSnap.voiceEnabled && vw >= 768;

      if (allowSectionDock && !onHomeWaitingForIntro) {
        for (const spot of spots) {
          const rect = spot.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (rect.bottom < 74 || rect.top > vh - 36) continue;
          const centerY = rect.top + rect.height / 2;
          const dist = Math.abs(centerY - focusY);
          if (spot.dataset.buddySpot === activeSeatRef.current) {
            activeSpotDist = dist;
            activeSpotEl = spot;
          }
          if (dist < bestDist) {
            bestDist = dist;
            bestSpot = spot;
          }
        }
        // Small hysteresis on desktop prevents rapid ping-pong right at the midpoint between two seats
        if (
          vw >= 768 &&
          activeSpotEl &&
          bestSpot !== activeSpotEl &&
          activeSpotDist <= bestDist + 24 &&
          activeSpotDist < vh * 0.6
        ) {
          bestSpot = activeSpotEl;
          bestDist = activeSpotDist;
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
      } else if (bestSpot && bestDist < vh * 0.6 && allowSectionDock) {
        const r = bestSpot.getBoundingClientRect();
        targetX = r.left + r.width / 2;
        targetY = r.top + r.height / 2;
        const spotK = Number(bestSpot.dataset.buddyScale || "1");
        targetScale = Math.max(0.4, (Math.max(r.width, r.height) / BASE_CANVAS_PX) * 1.48 * spotK);
        nextSeatId = bestSpot.dataset.buddySpot ?? null;
        isDockedRef.current = true;
      } else if (perch && brokenVoicePopOutRef.current && vw >= 768) {
        // Sound is OFF and user clicked Buddy: smoothly pop out from the navbar to show the message
        const r = perch.getBoundingClientRect();
        targetX = Math.max(64, Math.min(vw - 64, r.left + r.width / 2 - 28));
        targetY = r.bottom + 54;
        targetScale = 0.56;
        isDockedRef.current = false;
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

      // Active real-time gaze lock (e.g., turning toward "Hey, It's me Paul" during Hero reveal)
      const gazeLock = gazeTargetRef.current;
      if (gazeLock) {
        if (performance.now() >= gazeLock.until) {
          gazeTargetRef.current = null;
        } else {
          const targetEl = document.querySelector<HTMLElement>(gazeLock.selector);
          if (targetEl) {
            const tr = targetEl.getBoundingClientRect();
            if (tr.width > 0 && tr.height > 0) {
              const dx = tr.left + tr.width * 0.5 - posSpring.x;
              const dy = -(tr.top + tr.height * 0.5 - posSpring.y);
              const denom = Math.hypot(dx, dy, 180);
              sceneRef.current?.lookToward(dx / denom, dy / denom);
            }
          }
        }
      }

      // Trigger waypoint dialogue + expression + 3D prop on seat change.
      // On laptop/desktop, read immediately in real time as the user scrolls between sections.
      const navSettling =
        performance.now() < navSpeakUnlockAtRef.current &&
        !hasScrolledRef.current;
      if (nextSeatId !== activeSeatRef.current && !unmuteGreetingActiveRef.current) {
        if (navSettling && vw >= 768 && !mobileExpanded) {
          // During the post-navigation settle window (before user scrolls), dock silently & wait
          const spec = nextSeatId ? BUDDY_WAYPOINTS[nextSeatId] : undefined;
          sceneRef.current?.setProp(spec?.prop ?? "none");
        } else {
        activeSeatRef.current = nextSeatId;
        if (vw < 768 && !mobileExpanded) {
          const spec = nextSeatId ? BUDDY_WAYPOINTS[nextSeatId] : undefined;
          sceneRef.current?.setProp(spec?.prop ?? "none");
          if (!nextSeatId) {
            updateBuddyState({ activeSeatId: null, revealProgress: 0 });
          }
        } else if (!mobileExpanded) {
          if (nextSeatId) {
            const spec = BUDDY_WAYPOINTS[nextSeatId];
            if (spec?.silent) {
              sceneRef.current?.setProp("none");
              if (!getBuddySnapshot().isTalking) {
                updateBuddyState({ activeSeatId: null, revealProgress: 0 });
              }
            } else if (spec) {
              sceneRef.current?.setProp(spec.prop ?? "none");
              clearLineTimers();
              spokenDesktopSeatsRef.current.add(nextSeatId);
              if (spec.sequence && spec.sequence.length > 0) {
                const playStep = (stepIdx: number) => {
                  if (activeSeatRef.current !== nextSeatId) return;
                  const beat = spec.sequence?.[stepIdx];
                  if (!beat) return;
                  const nextBeat = spec.sequence?.[stepIdx + 1];
                  presentLine(nextSeatId, beat.line, beat.expression, {
                    hop: true,
                    gazeSelector: beat.gazeSelector,
                    gazeDurationMs: beat.gazeDurationMs,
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
              } else {
                presentLine(nextSeatId, spec.line, spec.expression, {
                  hop: true,
                  gazeSelector: spec.gazeSelector,
                  gazeDurationMs: spec.gazeDurationMs,
                });
              }
            }
          } else {
            // Leaving a seat into open space: clear seat visually without chopping off an active sentence
            sceneRef.current?.setProp("none");
            if (!getBuddySnapshot().isTalking) {
              updateBuddyState({ activeSeatId: null, revealProgress: 0 });
            }
          }
        }
        }
      }

      if (perch && getBuddySnapshot().perchLine) {
        const pr = perch.getBoundingClientRect();
        if (brokenVoicePopOutRef.current) {
          const buddyCx = Math.max(64, Math.min(vw - 64, pr.left + pr.width / 2 - 28));
          const buddyCy = pr.bottom + 54;
          const sphereR = (BASE_CANVAS_PX * 0.6 * 0.56) / 2;
          const right = Math.max(16, vw - (buddyCx - sphereR - 14));
          const top = buddyCy;
          setPerchBubblePos((prev) =>
            prev && Math.abs(prev.top - top) < 2 && Math.abs(prev.right - right) < 2
              ? prev
              : { top, right },
          );
        } else {
          const right = Math.max(16, vw - pr.left + 12);
          const top = pr.top + pr.height / 2;
          setPerchBubblePos((prev) =>
            prev && Math.abs(prev.top - top) < 2 && Math.abs(prev.right - right) < 2
              ? prev
              : { top, right },
          );
        }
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

  // Tap Buddy:
  // - When sound is OFF: play the broken-voice interaction (laptop pops out of navbar, mobile expands navbar)
  // - When sound is ON: on mobile expand Navbar with contextual message (or cycle outfits if already open)
  const handleTapBuddy = useCallback(() => {
    hideHoverTip();
    hasScrolledRef.current = true;
    clearIdleTimer();

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const snapNow = getBuddySnapshot();

    if (!snapNow.voiceEnabled) {
      if (brokenVoiceActiveRef.current) return;
      brokenVoiceActiveRef.current = true;
      clearBrokenVoiceTimers();
      clearLineTimers();
      stopInworldSpeech();

      // Distinguish free-tier limit exhaustion vs. user simply having sound toggled Off
      let mutedLine = BROKEN_VOICE_LINE;
      let mutedExpression: BuddyExpression = "dizzy";
      if (!snapNow.voiceLimitExhausted) {
        const idx = soundOffQuipIdxRef.current;
        soundOffQuipIdxRef.current = (idx + 1) % SOUND_OFF_QUIPS.length;
        const quip = SOUND_OFF_QUIPS[idx];
        mutedLine = quip.line;
        mutedExpression = quip.expression;
      }

      sceneRef.current?.setTalking(false);
      sceneRef.current?.setSpeechTone("playful");
      sceneRef.current?.setExpression(mutedExpression);
      sceneRef.current?.hop(0.95);

      if (isMobile) {
        updateBuddyState({
          mobileExpanded: true,
          mobileLine: mutedLine,
          expression: mutedExpression,
          revealProgress: 1,
          isTalking: false,
          perchLine: null,
        });

        brokenVoiceTimerRef.current = window.setTimeout(() => {
          brokenVoiceTimerRef.current = null;
          updateBuddyState({ mobileExpanded: false, expression: "happy" });
          sceneRef.current?.setExpression("happy");
          sceneRef.current?.setSpeechTone("normal");
          brokenVoiceReleaseTimerRef.current = window.setTimeout(() => {
            brokenVoiceReleaseTimerRef.current = null;
            brokenVoiceActiveRef.current = false;
          }, 480);
        }, 3600);
        return;
      }

      brokenVoicePopOutRef.current = true;
      updateBuddyState({
        perchLine: mutedLine,
        expression: mutedExpression,
        isTalking: false,
        activeSeatId: null,
        revealProgress: 0,
      });

      brokenVoiceTimerRef.current = window.setTimeout(() => {
        brokenVoiceTimerRef.current = null;
        brokenVoicePopOutRef.current = false;
        updateBuddyState({ perchLine: null, expression: "happy" });
        sceneRef.current?.setExpression("happy");
        sceneRef.current?.setSpeechTone("normal");
        brokenVoiceReleaseTimerRef.current = window.setTimeout(() => {
          brokenVoiceReleaseTimerRef.current = null;
          brokenVoiceActiveRef.current = false;
        }, 520);
      }, 3600);
      return;
    }

    if (isMobile && !snapNow.mobileExpanded) {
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
  }, [clearBrokenVoiceTimers, clearIdleTimer, clearLineTimers, hideHoverTip, openMobileBuddyForCurrentSection, presentLine, scheduleMobileCollapse]);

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
                {snap.voiceEnabled ? (
                  <>
                    Tap Buddy for{" "}
                    <span className="text-[var(--text-secondary)]">
                      {nextOutfit?.label ?? "a new look"}
                    </span>
                  </>
                ) : (
                  "Tap Buddy"
                )}
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Live single-take intro caption using the exact same typography as BuddySeat (.buddy-say / .buddy-word) */}
      {snap.preloaderPhase === "intro-flight" && snap.preloaderLine && (() => {
        const words = snap.preloaderLine.split(/\s+/).filter(Boolean);
        const feather = 2.4;
        const cursor = snap.revealProgress * (words.length + feather);
        return (
          <p
            ref={introCaptionRef}
            role="status"
            aria-live="polite"
            style={{
              position: "fixed",
              left: 0,
              top: 0,
              zIndex: 126,
              margin: 0,
              transition: "opacity 200ms ease-out",
            }}
            className="buddy-say pointer-events-none w-[min(340px,84vw)] opacity-0 will-change-transform"
          >
            {words.map((word, idx) => {
              const t = smoothstep01((cursor - idx) / feather);
              const opacity = 0.22 + 0.78 * t;
              return (
                <span
                  key={`${idx}-${word}`}
                  className="buddy-word"
                  style={{ opacity: Number(opacity.toFixed(3)) }}
                >
                  {word}
                  {idx < words.length - 1 ? " " : ""}
                </span>
              );
            })}
          </p>
        );
      })()}

      {snap.perchLine && !snap.mobileExpanded && (
        <div
          className="pointer-events-none fixed z-[65] hidden -translate-y-1/2 md:block"
          style={{
            top: perchBubblePos ? `${perchBubblePos.top}px` : "70px",
            right: perchBubblePos ? `${perchBubblePos.right}px` : "84px",
          }}
        >
          <motion.p
            key={snap.perchLine}
            role="status"
            aria-live="polite"
            initial={reduceMotion ? false : { opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            }
            className="buddy-say buddy-say-right w-[min(320px,calc(100vw-140px))] text-right"
            style={{
              margin: 0,
              color: "var(--text-main)",
            }}
          >
            {snap.perchLine}
          </motion.p>
        </div>
      )}
    </>,
    document.body,
  );
}
