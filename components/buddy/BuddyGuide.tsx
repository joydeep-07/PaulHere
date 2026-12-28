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
import {
  BUDDY_WAYPOINTS,
  HERO_IDLE_LINE,
  MOBILE_EXPAND_SEQUENCE,
  OUTFIT_SEQUENCE,
  PAGE_GREETINGS,
  type BuddyExpression,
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

  const [perchBubblePos, setPerchBubblePos] = useState<{ top: number; right: number } | null>(null);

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
        if (activeSeatRef.current) return;
        presentLine(null, greeting.line, greeting.expression, {
          hop: true,
          transientPerch: true,
        });
      }, 650);
      return () => window.clearTimeout(timer);
    }

    if (pathname === "/") {
      // Wait for Hero GSAP animation to finish before scheduling idle nudge
      idleTimerRef.current = window.setTimeout(() => {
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
      if (window.scrollY > 40) {
        hasScrolledRef.current = true;
        clearIdleTimer();
        // If user scrolls early during Hero loading, release Buddy immediately
        if (!getBuddySnapshot().heroIntroReady) {
          updateBuddyState({ heroIntroReady: true });
        }
      }
      if (window.innerWidth < 768 && window.scrollY > 90 && getBuddySnapshot().mobileExpanded) {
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

      if (nextSeatId !== activeSeatRef.current) {
        activeSeatRef.current = nextSeatId;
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
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [clearIdleTimer, clearLineTimers, mounted, presentLine]);

  // Tap Buddy: on mobile expand the Navbar first (then tap again to cycle outfits)
  const handleTapBuddy = useCallback(() => {
    hasScrolledRef.current = true;
    clearIdleTimer();

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    if (isMobile && !getBuddySnapshot().mobileExpanded) {
      updateBuddyState({ mobileExpanded: true });
      sceneRef.current?.hop(1.15);
      const playStep = (stepIdx: number) => {
        if (!getBuddySnapshot().mobileExpanded) return;
        const beat = MOBILE_EXPAND_SEQUENCE[stepIdx];
        if (!beat) return;
        const nextBeat = MOBILE_EXPAND_SEQUENCE[stepIdx + 1];
        presentLine("__mobile__", beat.line, beat.expression, {
          hop: stepIdx === 0 ? false : true,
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

    const nextIdx = (outfitIdxRef.current + 1) % OUTFIT_SEQUENCE.length;
    outfitIdxRef.current = nextIdx;
    const outfitMeta = OUTFIT_SEQUENCE[nextIdx];

    sceneRef.current?.setOutfit(outfitMeta.id);
    sceneRef.current?.hop(1.35);
    updateBuddyState({ outfit: outfitMeta.id });

    if (isMobile && getBuddySnapshot().mobileExpanded) {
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
  }, [clearIdleTimer, presentLine]);

  if (!mounted) return null;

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
          data-buddy-toggle=""
          aria-label="Buddy, the site's guide: tap him for a change of outfit"
          title="Tap Buddy to change outfit"
          className="buddy-body group cursor-pointer focus-visible:outline-none"
        >
          <span
            ref={headMountRef}
            data-buddy-head=""
            className="buddy-head is-3d block h-full w-full"
          />
        </button>
      </div>

      {snap.perchLine && !snap.mobileExpanded && (
        <div
          role="status"
          aria-live="polite"
          className="buddy-perch-toast"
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
