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
  const focusY = vh * 0.42;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-waypoint]"));

  let bestId: string | null = null;
  let bestDist = Infinity;

  for (const node of nodes) {
    const id = node.dataset.waypoint;
    if (!id || !BUDDY_WAYPOINTS[id]) continue;

    // On mobile the seat wrapper itself may be `hidden`, so measure its section
    let rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      const section = node.closest("section") ?? node.parentElement;
      if (!section) continue;
      rect = section.getBoundingClientRect();
    }
    if (rect.width === 0 || rect.height === 0) continue;
    if (rect.bottom < 70 || rect.top > vh - 20) continue;

    // Prefer section containing the reading line; otherwise nearest center
    const containsFocus = rect.top <= focusY && rect.bottom >= focusY;
    const centerY = rect.top + rect.height / 2;
    const dist = containsFocus ? 0 : Math.abs(centerY - focusY);

    if (dist < bestDist) {
      bestDist = dist;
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
  // Relaxed, smooth visual reading sweep (~220ms/word + slight punctuation breath)
  let ms = 650;
  for (const w of words) {
    ms += 175 + Math.min(w.length, 10) * 14;
    if (/[.!?…]$/.test(w)) ms += 220;
    else if (/[,;:—–]$/.test(w)) ms += 110;
  }
  return Math.max(1600, ms);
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
  const perchToastTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const hasScrolledRef = useRef(false);
  const activeSeatRef = useRef<string | null>(null);
  const isDockedRef = useRef(false);
  const lastMobileLineRef = useRef<string | null>(null);
  const lastMobileSectionRef = useRef<string | null>(null);
  const mobileOpenScrollYRef = useRef<number>(0);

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

  const clearLineTimers = useCallback(() => {
    if (revealRafRef.current !== null) {
      window.cancelAnimationFrame(revealRafRef.current);
      revealRafRef.current = null;
    }
    if (sequenceTimerRef.current !== null) {
      window.clearTimeout(sequenceTimerRef.current);
      sequenceTimerRef.current = null;
    }
  }, []);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const presentLine = useCallback(
    (
      seatId: string | null,
      text: string,
      expression: BuddyExpression,
      opts?: { hop?: boolean; transientPerch?: boolean; onComplete?: () => void },
    ) => {
      clearLineTimers();
      const ctrl = sceneRef.current;
      ctrl?.setExpression(expression);
      if (opts?.hop) ctrl?.hop(1);

      const durationMs = estimateRevealDurationMs(text);

      if (opts?.transientPerch) {
        updateBuddyState({
          expression,
          perchLine: text,
          isTalking: true,
        });
        ctrl?.setTalking(true);
        if (perchToastTimerRef.current !== null) {
          window.clearTimeout(perchToastTimerRef.current);
        }
        perchToastTimerRef.current = window.setTimeout(() => {
          updateBuddyState({ perchLine: null, isTalking: false });
          ctrl?.setTalking(false);
          opts?.onComplete?.();
        }, Math.max(2600, durationMs));
        return;
      }

      if (seatId === "__mobile__") {
        updateBuddyState({
          expression,
          mobileLine: text,
          revealProgress: 0,
          isTalking: true,
          perchLine: null,
        });
        ctrl?.setTalking(true);
      } else if (!seatId) {
        updateBuddyState({
          expression,
          perchLine: text,
          isTalking: true,
        });
        ctrl?.setTalking(true);
        if (perchToastTimerRef.current !== null) {
          window.clearTimeout(perchToastTimerRef.current);
        }
        perchToastTimerRef.current = window.setTimeout(() => {
          updateBuddyState({ perchLine: null, isTalking: false });
          ctrl?.setTalking(false);
          opts?.onComplete?.();
        }, Math.max(2600, durationMs));
        return;
      } else {
        updateBuddyState({
          activeSeatId: seatId,
          seatLine: text,
          expression,
          revealProgress: 0,
          isTalking: true,
          perchLine: null,
        });
        ctrl?.setTalking(true);
      }

      // Continuous 60-120fps liquid-ink faded -> dark sweep
      const startAt = performance.now();
      const stepSweep = (now: number) => {
        const raw = Math.min(1, (now - startAt) / durationMs);
        // Gentle ease-in-out curve so darkening starts & finishes smoothly
        const eased = raw < 0.5
          ? 2 * raw * raw
          : 1 - Math.pow(-2 * raw + 2, 2) / 2;

        updateBuddyState({
          revealProgress: eased,
          isTalking: raw < 0.96,
        });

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
    [clearLineTimers],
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

    const onPointerMove = (e: PointerEvent) => {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const nx = (e.clientX - cx) / Math.max(240, window.innerWidth * 0.4);
      const ny = -(e.clientY - cy) / Math.max(200, window.innerHeight * 0.4);
      controller.lookToward(nx, ny);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      clearLineTimers();
      clearIdleTimer();
      if (perchToastTimerRef.current !== null) {
        window.clearTimeout(perchToastTimerRef.current);
      }
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      controller.dispose();
      sceneRef.current = null;
    };
  }, [clearIdleTimer, clearLineTimers, mounted]);

  // Reset idle/seat state on route navigation & trigger greeting only if no inline seat is visible
  useEffect(() => {
    if (!mounted) return;
    activeSeatRef.current = null;
    hasScrolledRef.current = false;
    clearIdleTimer();
    updateBuddyState({ mobileExpanded: false, mobileLine: null });

    const greeting = PAGE_GREETINGS[pathname];
    if (greeting) {
      updateBuddyState({ activeSeatId: null, seatLine: null, revealProgress: 0 });
      const timer = window.setTimeout(() => {
        // Stay completely silent while collapsed on mobile
        if (window.innerWidth < 768) return;
        if (activeSeatRef.current) return;
        presentLine(null, greeting.line, greeting.expression, {
          hop: true,
          transientPerch: true,
        });
      }, 650);
      return () => window.clearTimeout(timer);
    }

    if (pathname === "/") {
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

    return () => clearIdleTimer();
  }, [clearIdleTimer, mounted, pathname, presentLine]);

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
      if (
        window.innerWidth < 768 &&
        getBuddySnapshot().mobileExpanded &&
        Math.abs(window.scrollY - mobileOpenScrollYRef.current) > 90
      ) {
        clearLineTimers();
        updateBuddyState({ mobileExpanded: false });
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
                          beat.pauseMs ?? 700,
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
  }, [clearIdleTimer, clearLineTimers, hideHoverTip, mounted, presentLine, updateHoverTipPosition]);

  // Tap Buddy: on mobile expand Navbar with contextual message from current page/section (reusing desktop config)
  const handleTapBuddy = useCallback(() => {
    hideHoverTip();
    hasScrolledRef.current = true;
    clearIdleTimer();

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && !getBuddySnapshot().mobileExpanded) {
      mobileOpenScrollYRef.current = window.scrollY;
      const sectionId = detectActiveSectionId();
      const spec: BuddyWaypointSpec | undefined = sectionId
        ? BUDDY_WAYPOINTS[sectionId]
        : undefined;
      const pageGreeting = PAGE_GREETINGS[pathname];
      const sameSection = sectionId !== null && sectionId === lastMobileSectionRef.current;

      updateBuddyState({ mobileExpanded: true });
      sceneRef.current?.setProp(spec?.prop ?? "none");
      sceneRef.current?.hop(1.15);

      // First time on a sequenced section (e.g., Hero): play desktop's exact sequence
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
                    beat.pauseMs ?? 850,
                  );
                }
              : undefined,
          });
        };
        playStep(0);
        return;
      }

      // Build contextual non-repeating candidate list directly from existing desktop config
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
      // Include other visible section waypoints on the current page so reopening stays fresh
      const pageNodes = document.querySelectorAll<HTMLElement>("[data-waypoint]");
      for (const node of pageNodes) {
        const id = node.dataset.waypoint;
        const wp = id ? BUDDY_WAYPOINTS[id] : undefined;
        if (wp && !wp.sequence) {
          pageWaypointLines.push({ line: wp.line, expression: wp.expression });
        }
      }
      // Ultimate fallback from existing hero greeting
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
      presentLine("__mobile__", fresh.line, fresh.expression, { hop: false });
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
      presentLine("__mobile__", outfitMeta.line, outfitMeta.expression, { hop: false });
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
  }, [clearIdleTimer, hideHoverTip, pathname, presentLine]);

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
