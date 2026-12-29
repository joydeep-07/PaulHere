"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  type AnimationPlaybackControls,
} from "framer-motion";
import { FiChevronRight, FiArrowRight } from "react-icons/fi";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  CATEGORIES,
  type PortfolioCategory,
  type CategoryId,
} from "@/data/featured";
import { ChevronRight, Layers } from "lucide-react";
import {
  AccentHeader,
  SECTION_HEADING_CLASSES,
  SECTION_SUBHEADING_CLASSES,
} from "@/components/ui";
import FrontendBanner from "@/components/banners/FrontendBanner";
import BackendBanner from "@/components/banners/BackendBanner";
import AiBanner from "@/components/banners/AiBanner";
import DatabaseBanner from "@/components/banners/DatabaseBanner";
import Circuit from "@/components/ui/Circuit";
import BuddySeat from "@/components/buddy/BuddySeat";
import { emitBuddyCue } from "@/components/buddy/buddyCueBus";
import {
  FEATURED_CATEGORY_QUIPS,
  FEATURED_DRAWER_QUIPS,
} from "@/components/buddy/buddyConfig";
import FeaturedDrawer from "./FeaturedDrawer";

export type { PortfolioCategory, CategoryId };

const BANNER_COMPONENTS: Record<
  CategoryId,
  React.ComponentType<{ className?: string }>
> = {
  frontend: FrontendBanner,
  backend: BackendBanner,
  ai: AiBanner,
  database: DatabaseBanner,
};

const CATEGORY_ACCENTS: Record<CategoryId, string> = {
  frontend: "var(--google-yellow)",
  backend: "var(--google-blue)",
  ai: "var(--google-red)",
  database: "var(--google-green)",
};

const CATEGORY_CIRCUIT_VARIANTS: Record<CategoryId, string> = {
  frontend: "amber",
  backend: "blue",
  ai: "warm",
  database: "emerald",
};

gsap.registerPlugin(ScrollTrigger);

const CARD_GAP = 20; // px gap between connected cards (matches Reviews)
const TOUCH_LOCK_THRESHOLD = 6; // px before deciding horizontal vs vertical scroll
const MOUSE_LOCK_THRESHOLD = 4; // px before locking horizontal mouse drag
const DISTANCE_THRESHOLD_RATIO = 0.2; // 20% of slide width advances on slow drag
const VELOCITY_THRESHOLD = 280; // px/s flick threshold
const MIN_FLICK_DISTANCE = 6; // px move past lock threshold for quick flicks
const VELOCITY_WINDOW_MS = 100; // Rolling sample window for smooth velocity
const STALE_POINTER_MS = 80; // Zero out velocity if pointer paused before release
const EDGE_RESISTANCE = 0.26; // Soft rubber-band resistance at first/last card

// Slightly overdamped spring: preserves release momentum with zero bounce (matches Reviews)
const SETTLE_SPRING = {
  type: "spring" as const,
  stiffness: 230,
  damping: 32,
  mass: 0.95,
  restDelta: 0.4,
  restSpeed: 4,
};

const TAB_TRANSITION_DURATION = 0.62;
const TAB_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface VelocitySample {
  x: number;
  t: number;
}

interface GestureState {
  active: boolean;
  source: "touch" | "pointer";
  id: number;
  startX: number;
  startY: number;
  startTrackX: number;
  baseIndex: number;
  axis: "pending" | "x" | "y";
  samples: VelocitySample[];
}

function getReleaseVelocity(samples: VelocitySample[]): number {
  if (samples.length < 2) return 0;
  const now = performance.now();
  const last = samples[samples.length - 1];
  if (now - last.t > STALE_POINTER_MS) return 0;

  const first = samples[0];
  const dt = (last.t - first.t) / 1000;
  if (dt < 0.008) return 0;

  const rawVx = (last.x - first.x) / dt;
  return Math.max(-3500, Math.min(3500, rawVx));
}

function applyEdgeResistance(rawX: number, minX: number): number {
  if (rawX > 0) return rawX * EDGE_RESISTANCE;
  if (rawX < minX) return minX + (rawX - minX) * EDGE_RESISTANCE;
  return rawX;
}

interface TrackDragOptions {
  trackRef: React.RefObject<HTMLDivElement | null>;
  count: number;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

function useTrackDrag({
  trackRef,
  count,
  activeIndex,
  onSelectIndex,
}: TrackDragOptions) {
  const x = useMotionValue(0);
  const [isDragging, setIsDragging] = useState(false);

  const slideStepRef = useRef(0);
  const activeIndexRef = useRef(activeIndex);
  const countRef = useRef(count);
  const onSelectIndexRef = useRef(onSelectIndex);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const suppressClickRef = useRef(false);
  const suppressClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const gestureRef = useRef<GestureState>({
    active: false,
    source: "touch",
    id: -1,
    startX: 0,
    startY: 0,
    startTrackX: 0,
    baseIndex: 0,
    axis: "pending",
    samples: [],
  });

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    countRef.current = count;
    onSelectIndexRef.current = onSelectIndex;
  }, [activeIndex, count, onSelectIndex]);

  const stopActiveAnimation = useCallback(() => {
    if (animationRef.current) {
      animationRef.current.stop();
      animationRef.current = null;
    }
  }, []);

  const scheduleSuppressClick = useCallback(() => {
    suppressClickRef.current = true;
    if (suppressClickTimerRef.current) {
      clearTimeout(suppressClickTimerRef.current);
    }
    suppressClickTimerRef.current = setTimeout(() => {
      suppressClickRef.current = false;
    }, 120);
  }, []);

  const animateToIndex = useCallback(
    (targetIdx: number, mode: "spring" | "tab", velocityX = 0) => {
      const step = slideStepRef.current;
      const total = countRef.current;
      if (step <= 0 || total === 0) return;

      const clampedIdx = Math.max(0, Math.min(targetIdx, total - 1));
      const targetX = -clampedIdx * step;
      const currentX = x.get();

      stopActiveAnimation();
      activeIndexRef.current = clampedIdx;

      const remaining = targetX - currentX;
      if (Math.abs(remaining) < 0.5 && Math.abs(velocityX) < 10) {
        x.set(targetX);
        return;
      }

      if (mode === "tab") {
        animationRef.current = animate(x, targetX, {
          type: "tween",
          duration: TAB_TRANSITION_DURATION,
          ease: TAB_EASE,
          onComplete: () => {
            animationRef.current = null;
          },
        });
        return;
      }

      // Preserve release momentum smoothly while preventing unnatural overshoot
      let launchVelocity = 0;
      if (velocityX * remaining > 0) {
        const maxSpeed = Math.max(400, Math.abs(remaining) * 5.2);
        launchVelocity =
          Math.sign(velocityX) * Math.min(Math.abs(velocityX), maxSpeed);
      } else {
        launchVelocity = velocityX * 0.4;
      }

      animationRef.current = animate(x, targetX, {
        ...SETTLE_SPRING,
        velocity: launchVelocity,
        onComplete: () => {
          animationRef.current = null;
        },
      });
    },
    [stopActiveAnimation, x],
  );

  // Measure slide width accurately before paint and on resize / breakpoint changes
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || count === 0) return;

    const updateMeasure = () => {
      const width = track.getBoundingClientRect().width;
      if (width <= 0) return;
      slideStepRef.current = width + CARD_GAP;
      if (!gestureRef.current.active && !animationRef.current) {
        x.set(-activeIndexRef.current * slideStepRef.current);
      }
    };

    updateMeasure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateMeasure);
      return () => window.removeEventListener("resize", updateMeasure);
    }

    const observer = new ResizeObserver(updateMeasure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [count, trackRef, x]);

  // Unified native touch & mouse drag lifecycle for zero-lag 1:1 tracking (matches Reviews)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count <= 1) return;

    const recordSample = (clientX: number) => {
      const now = performance.now();
      const samples = gestureRef.current.samples;
      samples.push({ x: clientX, t: now });
      const cutoff = now - VELOCITY_WINDOW_MS;
      while (samples.length > 2 && samples[0].t < cutoff) {
        samples.shift();
      }
    };

    const beginGesture = (
      source: "touch" | "pointer",
      id: number,
      clientX: number,
      clientY: number,
    ) => {
      if (slideStepRef.current <= 0) {
        const width = track.getBoundingClientRect().width;
        if (width > 0) slideStepRef.current = width + CARD_GAP;
      }
      if (slideStepRef.current <= 0) return;

      stopActiveAnimation();
      const currentX = x.get();
      const baseIndex = Math.max(
        0,
        Math.min(Math.round(-currentX / slideStepRef.current), countRef.current - 1),
      );

      gestureRef.current = {
        active: true,
        source,
        id,
        startX: clientX,
        startY: clientY,
        startTrackX: currentX,
        baseIndex,
        axis: "pending",
        samples: [{ x: clientX, t: performance.now() }],
      };
    };

    const moveGesture = (
      clientX: number,
      clientY: number,
      event: TouchEvent | PointerEvent,
    ) => {
      const gesture = gestureRef.current;
      if (!gesture.active) return;

      const dx = clientX - gesture.startX;
      const dy = clientY - gesture.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (gesture.axis === "pending") {
        const threshold =
          gesture.source === "touch"
            ? TOUCH_LOCK_THRESHOLD
            : MOUSE_LOCK_THRESHOLD;

        if (absX < threshold && absY < threshold) return;

        // Yield cleanly to vertical page scrolling on touch devices
        if (gesture.source === "touch" && absY > absX * 1.1) {
          gesture.axis = "y";
          return;
        }

        if (absX >= threshold) {
          gesture.axis = "x";
          // Re-anchor visual origin to dead-zone crossing to avoid initial jump
          // while preserving velocity samples so fast flicks stay responsive
          gesture.startX = clientX;
          gesture.startTrackX = x.get();
          setIsDragging(true);
          if (gesture.source === "pointer") {
            window.getSelection()?.removeAllRanges();
          }
        } else {
          return;
        }
      }

      if (gesture.axis !== "x") return;

      if (event.cancelable) {
        event.preventDefault();
      }

      const step = slideStepRef.current;
      const minX = -(countRef.current - 1) * step;
      const deltaFromAnchor = clientX - gesture.startX;
      const rawNextX = gesture.startTrackX + deltaFromAnchor;

      x.set(applyEdgeResistance(rawNextX, minX));
      recordSample(clientX);
    };

    const endGesture = () => {
      const gesture = gestureRef.current;
      if (!gesture.active) return;

      const wasHorizontal = gesture.axis === "x";
      const startTrackX = gesture.startTrackX;
      const baseIndex = gesture.baseIndex;
      const samples = gesture.samples;

      gesture.active = false;
      gesture.axis = "pending";

      if (!wasHorizontal) return;

      scheduleSuppressClick();
      setIsDragging(false);

      const step = slideStepRef.current;
      const total = countRef.current;
      if (step <= 0 || total <= 1) return;

      const vx = getReleaseVelocity(samples);
      const currentX = x.get();
      const dragDelta = currentX - startTrackX;
      const sampleDelta =
        samples.length >= 2
          ? samples[samples.length - 1].x - samples[0].x
          : dragDelta;
      const effectiveDelta =
        Math.abs(sampleDelta) > Math.abs(dragDelta) ? sampleDelta : dragDelta;
      const floatIndex = -currentX / step;
      const displacement = floatIndex - baseIndex;

      let targetIndex = Math.round(floatIndex);

      if (targetIndex === baseIndex) {
        if (
          (displacement > DISTANCE_THRESHOLD_RATIO && vx <= 120) ||
          (vx < -VELOCITY_THRESHOLD && effectiveDelta < -MIN_FLICK_DISTANCE)
        ) {
          targetIndex = baseIndex + 1;
        } else if (
          (displacement < -DISTANCE_THRESHOLD_RATIO && vx >= -120) ||
          (vx > VELOCITY_THRESHOLD && effectiveDelta > MIN_FLICK_DISTANCE)
        ) {
          targetIndex = baseIndex - 1;
        }
      } else if (targetIndex > baseIndex && vx > VELOCITY_THRESHOLD) {
        // User flicked back right to cancel forward drag
        targetIndex = baseIndex;
      } else if (targetIndex < baseIndex && vx < -VELOCITY_THRESHOLD) {
        // User flicked back left to cancel backward drag
        targetIndex = baseIndex;
      }

      targetIndex = Math.max(0, Math.min(targetIndex, total - 1));
      animateToIndex(targetIndex, "spring", vx);
      onSelectIndexRef.current(targetIndex);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      beginGesture("touch", touch.identifier, touch.clientX, touch.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const gesture = gestureRef.current;
      if (!gesture.active || gesture.source !== "touch") return;
      const touch = Array.from(e.touches).find(
        (t) => t.identifier === gesture.id,
      );
      if (!touch) return;
      moveGesture(touch.clientX, touch.clientY, e);
    };

    const onTouchEnd = (e: TouchEvent) => {
      const gesture = gestureRef.current;
      if (!gesture.active || gesture.source !== "touch") return;
      const stillActive = Array.from(e.touches).some(
        (t) => t.identifier === gesture.id,
      );
      if (!stillActive) endGesture();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      beginGesture("pointer", e.pointerId, e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      const gesture = gestureRef.current;
      if (
        !gesture.active ||
        gesture.source !== "pointer" ||
        e.pointerId !== gesture.id
      ) {
        return;
      }
      moveGesture(e.clientX, e.clientY, e);
    };

    const onPointerEnd = (e: PointerEvent) => {
      const gesture = gestureRef.current;
      if (
        !gesture.active ||
        gesture.source !== "pointer" ||
        e.pointerId !== gesture.id
      ) {
        return;
      }
      endGesture();
    };

    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchmove", onTouchMove, { passive: false });
    track.addEventListener("touchend", onTouchEnd, { passive: true });
    track.addEventListener("touchcancel", onTouchEnd, { passive: true });

    track.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerEnd);
    window.addEventListener("pointercancel", onPointerEnd);
    window.addEventListener("blur", endGesture);

    return () => {
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchmove", onTouchMove);
      track.removeEventListener("touchend", onTouchEnd);
      track.removeEventListener("touchcancel", onTouchEnd);

      track.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", endGesture);
    };
  }, [animateToIndex, count, scheduleSuppressClick, stopActiveAnimation, trackRef, x]);

  useEffect(() => {
    return () => {
      stopActiveAnimation();
      if (suppressClickTimerRef.current) {
        clearTimeout(suppressClickTimerRef.current);
      }
    };
  }, [stopActiveAnimation]);

  return { x, isDragging, animateToIndex, suppressClickRef };
}

const Featured: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("frontend");
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioCategory | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const activeIndicatorRef = useRef<HTMLDivElement | null>(null);
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const drawerQuipIdxRef = useRef(0);
  const seenCategoriesRef = useRef<Set<CategoryId>>(new Set());
  const rawId = useId().replace(/:/g, "");
  const desktopCircuitMaskId = `featured-circuit-desktop-${rawId}`;
  const mobileCircuitMaskId = `featured-circuit-mobile-${rawId}`;
  const categoryRefs = useRef<Record<CategoryId, HTMLDivElement | null>>({
    frontend: null,
    backend: null,
    ai: null,
    database: null,
  });
  const mobileTabRefs = useRef<Record<CategoryId, HTMLButtonElement | null>>({
    frontend: null,
    backend: null,
    ai: null,
    database: null,
  });

  const activeIndex = useMemo(
    () => CATEGORIES.findIndex((item) => item.id === activeCategory),
    [activeCategory],
  );

  const activeItem: PortfolioCategory =
    CATEGORIES[activeIndex] ?? CATEGORIES[0];

  const activeAccent = CATEGORY_ACCENTS[activeItem.id];
  const activeCircuitVariant = CATEGORY_CIRCUIT_VARIANTS[activeItem.id];

  const scrollTabIntoView = useCallback((id: CategoryId) => {
    const tabEl = mobileTabRefs.current[id];
    if (tabEl) {
      tabEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, []);

  const handleSelectIndexFromDrag = useCallback(
    (index: number) => {
      const target = CATEGORIES[index];
      if (!target) return;
      setActiveCategory(target.id);
      scrollTabIntoView(target.id);
    },
    [scrollTabIntoView],
  );

  const desktopDrag = useTrackDrag({
    trackRef: desktopTrackRef,
    count: CATEGORIES.length,
    activeIndex,
    onSelectIndex: handleSelectIndexFromDrag,
  });

  const mobileDrag = useTrackDrag({
    trackRef: mobileTrackRef,
    count: CATEGORIES.length,
    activeIndex,
    onSelectIndex: handleSelectIndexFromDrag,
  });

  const handleOpenCategoryDrawer = useCallback((category: PortfolioCategory) => {
    setSelectedCategory(category);
    const quipIdx = drawerQuipIdxRef.current;
    drawerQuipIdxRef.current = (quipIdx + 1) % FEATURED_DRAWER_QUIPS.length;
    const quip = FEATURED_DRAWER_QUIPS[quipIdx];
    if (quip) {
      emitBuddyCue({
        type: "speak",
        seatId: "featured",
        line: quip.line,
        expression: quip.expression,
        hop: quip.hop ?? true,
        gazeSelector: ".feat-image-wrap",
        gazeDurationMs: 2200,
        onceKey: `featured-drawer-${category.id}`,
      });
    }
  }, []);

  const handleCategoryChange = (newId: CategoryId) => {
    if (newId === activeCategory) return;
    const newIndex = CATEGORIES.findIndex((item) => item.id === newId);
    if (newIndex < 0) return;
    setActiveCategory(newId);
    desktopDrag.animateToIndex(newIndex, "tab");
    mobileDrag.animateToIndex(newIndex, "tab");
    scrollTabIntoView(newId);

    const quip = FEATURED_CATEGORY_QUIPS[newId];
    if (quip && !seenCategoriesRef.current.has(newId)) {
      seenCategoriesRef.current.add(newId);
      emitBuddyCue({
        type: "speak",
        seatId: "featured",
        line: quip.line,
        expression: quip.expression,
        hop: quip.hop ?? true,
        gazeSelector: ".feat-image-wrap",
        gazeDurationMs: 2200,
        onceKey: `featured-cat-${newId}`,
      });
      return;
    }

    emitBuddyCue({
      type: "gaze",
      selector: ".feat-image-wrap",
      durationMs: 1400,
      expression: quip?.expression ?? "happy",
    });
  };

  // Active Category Indicator Animation (Desktop)
  useEffect(() => {
    const currentElement = categoryRefs.current[activeCategory];
    if (currentElement && activeIndicatorRef.current) {
      gsap.to(activeIndicatorRef.current, {
        y: currentElement.offsetTop,
        height: currentElement.offsetHeight,
        duration: 0.3,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  }, [activeCategory]);

  // GSAP ScrollTrigger Sequence Setup
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      // Circuit signal pulses scoped to the Featured section
      gsap.fromTo(
        ".circuit-pulse-1a",
        { strokeDashoffset: 464 },
        { strokeDashoffset: 0, duration: 3.4, repeat: -1, ease: "none" },
      );
      gsap.fromTo(
        ".circuit-pulse-1b",
        { strokeDashoffset: 408 },
        {
          strokeDashoffset: 0,
          duration: 4.1,
          delay: 0.9,
          repeat: -1,
          ease: "none",
        },
      );
      gsap.fromTo(
        ".circuit-pulse-1c",
        { strokeDashoffset: 440 },
        {
          strokeDashoffset: 0,
          duration: 3.8,
          delay: 1.7,
          repeat: -1,
          ease: "none",
        },
      );

      gsap.set(".feat-line-draw", {
        scaleX: 0,
        transformOrigin: "left center",
      });

      gsap.set(".feat-label-reveal", {
        y: 20,
        opacity: 0,
      });

      gsap.set(".feat-heading-line", {
        yPercent: 120,
      });

      gsap.set(".feat-menu-item", {
        x: -30,
        opacity: 0,
      });

      gsap.set(".feat-image-wrap", {
        clipPath: "inset(100% 0% 0% 0%)",
      });

      gsap.set(".feat-mobile-card", {
        y: 30,
        opacity: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          once: true,
        },
      });

      tl.to(".feat-label-reveal", {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: "power3.out",
      })
        .to(
          ".feat-heading-line",
          {
            yPercent: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.inOut",
          },
          "-=0.4",
        )
        .to(
          ".feat-menu-item",
          {
            x: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: "power3.out",
          },
          "-=0.5",
        )
        .to(
          ".feat-image-wrap",
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power4.inOut",
            clearProps: "clipPath",
          },
          "-=0.6",
        )
        .to(
          ".feat-line-draw",
          {
            scaleX: 1,
            duration: 0.8,
            ease: "power3.inOut",
          },
          "-=0.4",
        )
        .to(
          ".feat-mobile-card",
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.8",
        );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden px-4 md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-6 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <AccentHeader text="Featured" className="mb-4" />

            <h2
              className={SECTION_HEADING_CLASSES}
              style={{ color: "var(--text-main)" }}
            >
              <div className="overflow-hidden">
                <span className="feat-heading-line block">
                  Build systems that fit
                </span>
              </div>
              <div className="overflow-hidden">
                <span
                  className="feat-heading-line block"
                  style={{ color: "var(--google-yellow)" }}
                >
                  modern products.
                </span>
              </div>
            </h2>
          </div>

          <div className="hidden lg:flex lg:pb-1 shrink-0">
            <BuddySeat id="featured" align="right" spotSize={80} />
          </div>
        </div>

        {/* ========== DESKTOP / LAPTOP ========== */}
        <div className="hidden grid-cols-4 items-start gap-12 lg:grid">
          {/* LEFT CATEGORY MENU */}
          <div className="relative flex h-full flex-col justify-between">
            <div className="relative">
              <div
                ref={activeIndicatorRef}
                className="pointer-events-none absolute left-0 z-0 w-full rounded-l-xl transition-colors duration-300"
                style={{
                  borderLeft: `3px solid ${activeAccent}`,
                  background:
                    "linear-gradient(to right, var(--bg-secondary), transparent)",
                }}
              />
              <div className="relative z-10 flex flex-col">
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category.id;
                  const itemAccent = CATEGORY_ACCENTS[category.id];
                  return (
                    <div
                      key={category.id}
                      ref={(el) => {
                        categoryRefs.current[category.id] = el;
                      }}
                      onClick={() => handleCategoryChange(category.id)}
                      className="feat-menu-item group relative z-10 min-w-0 cursor-pointer"
                    >
                      <div
                        className="flex items-center justify-between gap-6 px-4 py-5 transition-all duration-300"
                        style={{
                          color: isActive
                            ? "var(--text-main)"
                            : "var(--text-secondary)",
                        }}
                      >
                        <div>
                          <h3
                            className={`flex items-center gap-2 text-base transition-all ${
                              isActive ? "font-semibold" : "font-normal"
                            }`}
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: itemAccent }}
                              aria-hidden="true"
                            />
                            <span>{category.title}</span>
                          </h3>
                          <p
                            className="mt-1 pl-3.5 text-[11px]"
                            style={{
                              color: isActive
                                ? itemAccent
                                : "var(--text-secondary)",
                            }}
                          >
                            {category.count}
                          </p>
                        </div>
                        <FiChevronRight
                          size={16}
                          className={`transition-all duration-200 ${
                            isActive
                              ? "translate-x-1 opacity-100"
                              : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                          }`}
                          style={{ color: itemAccent }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT FEATURED CATEGORY */}
          <div
            className="relative col-span-3 h-[400px] border border-[var(--border-light)]/50 overflow-hidden rounded-sm"
            style={{ backgroundColor: "var(--bg-secondary)" }}
          >
            <div
              ref={desktopTrackRef}
              className={`feat-image-wrap group relative h-full w-full overflow-hidden touch-pan-y select-none ${
                desktopDrag.isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
              <motion.div
                style={{ x: desktopDrag.x, gap: `${CARD_GAP}px` }}
                className="flex h-full w-full will-change-transform"
              >
                {CATEGORIES.map((category) => {
                  const Banner = BANNER_COMPONENTS[category.id];
                  const cardAccent = CATEGORY_ACCENTS[category.id];
                  return (
                    <div
                      key={category.id}
                      className="relative h-full w-full min-w-full shrink-0 overflow-hidden"
                      style={{ backgroundColor: "var(--bg-secondary)" }}
                      onClick={() => {
                        if (desktopDrag.suppressClickRef.current) return;
                        handleOpenCategoryDrawer(category);
                      }}
                    >
                      <div className="feat-image-inner pointer-events-none absolute inset-0 h-full w-full">
                        <Banner className="h-full w-full" />
                      </div>

                      <div className="absolute right-8 bottom-8 left-8 z-10">
                        <div className="flex items-end justify-between gap-6">
                          <div className="max-w-2xl">
                            <div className="mt-4 flex items-center gap-2">
                              <Layers
                                size={15}
                                className="shrink-0"
                                style={{ color: cardAccent }}
                              />
                              <span className="text-sm text-[var(--text-main)]">
                                {category.location}
                              </span>
                            </div>
                            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                              {category.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (desktopDrag.suppressClickRef.current) return;
                              handleOpenCategoryDrawer(category);
                            }}
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-all duration-300 hover:translate-x-1"
                            style={{ backgroundColor: cardAccent }}
                            aria-label="View category details"
                          >
                            <FiArrowRight size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
              <div className="pointer-events-none absolute top-0 right-0 aspect-[2/3] h-[100%] overflow-hidden">
                <Circuit
                  variant={activeCircuitVariant}
                  pulseGroup="card-1"
                  maskId={desktopCircuitMaskId}
                  className="z-[5]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Footer */}
        <div className="relative mt-8 hidden pt-6 lg:block">
          <div
            className="feat-line-draw absolute top-0 left-0 h-px w-full"
            style={{ backgroundColor: "var(--border-light)" }}
          />
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <p
                className="max-w-sm text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Explore selected projects, architectures, and tools across core
                software engineering domains.
              </p>
            </div>
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCategoryChange(category.id)}
                    aria-label={`Select ${category.title}`}
                    className="h-1 rounded-full transition-all duration-300"
                    style={{
                      width: activeCategory === category.id ? "36px" : "14px",
                      backgroundColor:
                        activeCategory === category.id
                          ? CATEGORY_ACCENTS[category.id]
                          : "var(--border-light)",
                    }}
                  />
                ))}
              </div>
              <div
                className="text-xs font-medium tracking-wider"
                style={{ color: "var(--text-secondary)" }}
              >
                0{activeIndex + 1} / 0{CATEGORIES.length}
              </div>
            </div>
          </div>
        </div>

        {/* ========== MOBILE ARCHITECTURE ========== */}
        <div className="relative z-20 space-y-5 lg:hidden">
          {/* Horizontally Slidable Pill Tabs */}
          <div
            role="tablist"
            aria-label="Engineering tracks"
            className="no-scrollbar flex w-full touch-pan-x gap-2.5 overflow-x-auto pb-2"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category.id;
              const tabAccent = CATEGORY_ACCENTS[category.id];
              return (
                <button
                  key={category.id}
                  ref={(el) => {
                    mobileTabRefs.current[category.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(category.id)}
                  className="relative shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-200 active:scale-95"
                  style={{
                    borderColor: isActive ? tabAccent : "var(--border-light)",
                    backgroundColor: isActive
                      ? "transparent"
                      : "var(--bg-secondary)",
                    color: isActive ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{ backgroundColor: tabAccent }}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isActive ? "#ffffff" : tabAccent,
                      }}
                      aria-hidden="true"
                    />
                    {category.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Single Sliding Banner Card for Active Tab */}
          <div
            ref={mobileTrackRef}
            className={`feat-mobile-card group relative h-[300px] w-full overflow-hidden rounded-sm border touch-pan-y select-none sm:h-[340px] ${
              mobileDrag.isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            style={{ borderColor: "var(--border-light)" }}
          >
            <motion.div
              style={{ x: mobileDrag.x, gap: `${CARD_GAP}px` }}
              className="flex h-full w-full will-change-transform"
            >
              {CATEGORIES.map((category) => {
                const Banner = BANNER_COMPONENTS[category.id];
                const cardAccent = CATEGORY_ACCENTS[category.id];
                return (
                  <div
                    key={category.id}
                    onClick={() => {
                      if (mobileDrag.suppressClickRef.current) return;
                      handleOpenCategoryDrawer(category);
                    }}
                    className="relative h-full w-full min-w-full shrink-0 overflow-hidden rounded-sm"
                    style={{ backgroundColor: "var(--bg-secondary)" }}
                  >
                    <div className="pointer-events-none h-full w-full">
                      <Banner className="h-full w-full" />
                    </div>

                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 94%, transparent) 0%, color-mix(in srgb, var(--bg-main) 55%, transparent) 50%, transparent 100%)",
                      }}
                    />

                    <div className="absolute right-5 bottom-5 left-5 z-10">
                      <p
                        className="mb-1.5 text-[9px] uppercase tracking-[0.2em]"
                        style={{ color: cardAccent }}
                      >
                        Featured engineering track
                      </p>

                      <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          {/* <h3
                            className={SECTION_SUBHEADING_CLASSES}
                            style={{ color: "var(--text-main)" }}
                          >
                            {category.title}
                          </h3> */}

                          <p
                            className="mt-1.5 line-clamp-2 max-w-[95%] text-xs leading-relaxed sm:text-sm"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            {category.description}
                          </p>
                        </div>

                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: cardAccent }}
                        >
                          <ChevronRight size={15} />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
            <div className="pointer-events-none absolute top-0 right-0 aspect-[2/3] h-[78%] overflow-hidden sm:h-[82%]">
              <Circuit
                variant={activeCircuitVariant}
                pulseGroup="card-1"
                maskId={mobileCircuitMaskId}
                className="z-[5]"
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 pt-1">
           
            <p
              className="px-2 text-center text-[10px] md:text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore selected projects, architectures, and tools across core
              software engineering domains.
            </p>
          </div>
        </div>
      </div>

      {/* DRAWER */}
      <FeaturedDrawer
        selectedCategory={selectedCategory}
        categories={CATEGORIES}
        bannerComponents={BANNER_COMPONENTS}
        categoryAccents={CATEGORY_ACCENTS}
        onClose={() => setSelectedCategory(null)}
        onSelectCategory={setSelectedCategory}
      />
    </section>
  );
};

export default Featured;
