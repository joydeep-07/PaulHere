"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowUp, User } from "lucide-react";
import {
  animate,
  motion,
  useMotionValue,
  type AnimationPlaybackControls,
} from "framer-motion";
import ReviewSkeleton from "./ReviewSkeleton";
import LeaveReview from "./LeaveReview";
import BuddySeat from "@/components/buddy/BuddySeat";
import { emitBuddyCue } from "@/components/buddy/buddyCueBus";
import { supabase } from "@/lib/supabaseClient";
import { AccentHeader, SECTION_HEADING_CLASSES } from "@/components/ui";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Review {
  id: string | number;
  name: string;
  role: string;
  review: string;
  image_url?: string | null;
  created_at?: string;
}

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

const SLIDE_DURATION = 10000; // Pause duration while circle completes (ms)
const AUTO_TRANSITION_DURATION = 0.72; // Smooth auto-advance glide duration (s)
const CARD_GAP = 20; // px gap between connected cards
const RADIUS = 36;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const WORD_LIMIT = 35;

const TOUCH_LOCK_THRESHOLD = 6; // px before deciding horizontal vs vertical scroll
const MOUSE_LOCK_THRESHOLD = 4; // px before locking horizontal mouse drag
const DISTANCE_THRESHOLD_RATIO = 0.2; // 20% of slide width advances on slow drag
const VELOCITY_THRESHOLD = 280; // px/s flick threshold
const MIN_FLICK_DISTANCE = 6; // px move past lock threshold for quick flicks
const VELOCITY_WINDOW_MS = 100; // Rolling sample window for smooth velocity
const STALE_POINTER_MS = 80; // Zero out velocity if pointer paused before release

// Slightly overdamped spring: preserves release momentum with zero bounce
const SETTLE_SPRING = {
  type: "spring" as const,
  stiffness: 230,
  damping: 32,
  mass: 0.95,
  restDelta: 0.4,
  restSpeed: 4,
};

const AUTO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const Reviews: React.FC = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [loadedImages, setLoadedImages] = useState<
    Record<string | number, boolean>
  >({});
  // Virtual index inside extendedReviews (1 = first real review)
  const [virtualIndex, setVirtualIndex] = useState<number>(1);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [reviews, setReviews] = useState<Review[]>([]);

  const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoldingRef = useRef<boolean>(false);

  // Physics & gesture refs (kept out of React state to avoid mid-drag re-renders)
  const x = useMotionValue(0);
  const slideStepRef = useRef<number>(0);
  const virtualIndexRef = useRef<number>(1);
  const reviewCountRef = useRef<number>(0);
  const extendedCountRef = useRef<number>(0);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const suppressClickRef = useRef<boolean>(false);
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
    baseIndex: 1,
    axis: "pending",
    samples: [],
  });

  // Clone last card at start and first card at end for seamless right-to-left looping
  const extendedReviews = useMemo(() => {
    if (reviews.length === 0) return [];
    if (reviews.length === 1) return reviews;
    return [reviews[reviews.length - 1], ...reviews, reviews[0]];
  }, [reviews]);

  const hasClones = reviews.length > 1;

  // Keep refs synchronized with latest state
  useEffect(() => {
    virtualIndexRef.current = virtualIndex;
  }, [virtualIndex]);

  useEffect(() => {
    reviewCountRef.current = reviews.length;
    extendedCountRef.current = extendedReviews.length;
  }, [reviews.length, extendedReviews.length]);

  // Map virtualIndex back to real 0-based review index
  const activeRealIndex = useMemo(() => {
    if (reviews.length === 0) return 0;
    if (!hasClones) return 0;
    if (virtualIndex === 0) return reviews.length - 1;
    if (virtualIndex === extendedReviews.length - 1) return 0;
    return virtualIndex - 1;
  }, [virtualIndex, reviews.length, hasClones, extendedReviews.length]);

  const stopActiveAnimation = useCallback(() => {
    if (animationRef.current) {
      animationRef.current.stop();
      animationRef.current = null;
    }
  }, []);

  // Silently wrap cloned boundary positions to their identical real counterparts
  const normalizeCloneIndex = useCallback((idx: number) => {
    const count = reviewCountRef.current;
    const extCount = extendedCountRef.current;
    const step = slideStepRef.current;
    if (count <= 1 || step <= 0) return idx;

    let nextIdx = idx;
    if (idx === extCount - 1) {
      nextIdx = 1;
    } else if (idx === 0) {
      nextIdx = count;
    }

    if (nextIdx !== idx) {
      virtualIndexRef.current = nextIdx;
      x.set(-nextIdx * step);
      setVirtualIndex(nextIdx);
    }
    return nextIdx;
  }, [x]);

  // Keep track offset strictly inside the rendered clone range while dragging
  const wrapTrackX = useCallback((rawX: number) => {
    const count = reviewCountRef.current;
    const step = slideStepRef.current;
    if (count <= 1 || step <= 0) return { wrappedX: rawX, shift: 0 };

    const loopWidth = count * step;
    let wrappedX = rawX;
    let shift = 0;

    while (wrappedX >= 0) {
      wrappedX -= loopWidth;
      shift -= loopWidth;
    }
    while (wrappedX <= -(count + 1) * step) {
      wrappedX += loopWidth;
      shift += loopWidth;
    }

    return { wrappedX, shift };
  }, []);

  const animateToIndex = useCallback(
    (targetIdx: number, mode: "spring" | "auto", velocityX = 0) => {
      const step = slideStepRef.current;
      const extCount = extendedCountRef.current;
      if (step <= 0 || extCount === 0) return;

      const clampedIdx = Math.max(0, Math.min(targetIdx, extCount - 1));
      const targetX = -clampedIdx * step;
      const currentX = x.get();

      stopActiveAnimation();
      virtualIndexRef.current = clampedIdx;
      setVirtualIndex(clampedIdx);

      const remaining = targetX - currentX;
      if (Math.abs(remaining) < 0.5 && Math.abs(velocityX) < 10) {
        x.set(targetX);
        normalizeCloneIndex(clampedIdx);
        return;
      }

      if (mode === "auto") {
        animationRef.current = animate(x, targetX, {
          type: "tween",
          duration: AUTO_TRANSITION_DURATION,
          ease: AUTO_EASE,
          onComplete: () => {
            animationRef.current = null;
            normalizeCloneIndex(clampedIdx);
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
          normalizeCloneIndex(clampedIdx);
        },
      });
    },
    [normalizeCloneIndex, stopActiveAnimation, x],
  );

  const scheduleSuppressClick = useCallback(() => {
    suppressClickRef.current = true;
    if (suppressClickTimerRef.current) {
      clearTimeout(suppressClickTimerRef.current);
    }
    suppressClickTimerRef.current = setTimeout(() => {
      suppressClickRef.current = false;
    }, 120);
  }, []);

  // Measure slide width accurately before paint and on every resize
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || reviews.length === 0) return;

    const updateMeasure = () => {
      const width = track.getBoundingClientRect().width;
      if (width <= 0) return;
      slideStepRef.current = width + CARD_GAP;
      if (!gestureRef.current.active) {
        stopActiveAnimation();
        x.set(-virtualIndexRef.current * slideStepRef.current);
      }
    };

    updateMeasure();

    const observer = new ResizeObserver(updateMeasure);
    observer.observe(track);

    return () => {
      observer.disconnect();
    };
  }, [loading, reviews.length, stopActiveAnimation, x]);

  // Cleanup animations & timers on unmount
  useEffect(() => {
    return () => {
      stopActiveAnimation();
      if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);
      if (suppressClickTimerRef.current) {
        clearTimeout(suppressClickTimerRef.current);
      }
    };
  }, [stopActiveAnimation]);

  // GSAP Scroll Reveal Animation
  useGSAP(
    () => {
      gsap.config({ force3D: true });

      gsap.set(".reviews-label-wrapper", { y: 20, opacity: 0 });
      gsap.set(".reviews-accent-line", {
        scaleX: 0,
        transformOrigin: "left center",
      });

      gsap.set(".slide-text-left", {
        clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)",
        x: -40,
        opacity: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
        defaults: { ease: "expo.out" },
      });

      tl.to(".reviews-label-wrapper", {
        y: 0,
        opacity: 1,
        duration: 0.6,
        onStart: () => {
          emitBuddyCue({
            type: "gaze",
            selector: ".reviews-heading-cue",
            durationMs: 1800,
            expression: "happy",
          });
        },
      })
        .to(
          ".reviews-accent-line",
          {
            scaleX: 1,
            duration: 0.8,
            ease: "power2.out",
          },
          "-=0.4",
        )
        .to(
          ".slide-text-left",
          {
            clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
            x: 0,
            opacity: 1,
            duration: 1.1,
            stagger: 0.12,
          },
          "-=0.5",
        );
    },
    { scope: containerRef },
  );

  // FETCH REVIEWS -- SUPABASE
  useEffect(() => {
    const fetchReviews = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const nextReviews = data as Review[];
        const initialIndex = nextReviews.length > 1 ? 1 : 0;
        virtualIndexRef.current = initialIndex;
        setReviews(nextReviews);
        setVirtualIndex(initialIndex);
      }

      setLoading(false);
    };

    fetchReviews();
  }, []);

  // Auto-advance after circle finishes filling (SLIDE_DURATION)
  useEffect(() => {
    if (isPaused || isDragging || reviews.length <= 1) return;

    const timer = setTimeout(() => {
      const currentIdx = normalizeCloneIndex(virtualIndexRef.current);
      setExpandedId(null);
      animateToIndex(currentIdx + 1, "auto");
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [
    activeRealIndex,
    isPaused,
    isDragging,
    reviews.length,
    animateToIndex,
    normalizeCloneIndex,
  ]);

  const handleHoldRelease = useCallback(() => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
    }
    if (isHoldingRef.current) {
      isHoldingRef.current = false;
      setIsPaused(false);
    }
  }, []);

  // Compute smooth rolling velocity (px/s) from recent gesture samples
  const getReleaseVelocity = (samples: VelocitySample[]): number => {
    if (samples.length < 2) return 0;
    const now = performance.now();
    const last = samples[samples.length - 1];
    if (now - last.t > STALE_POINTER_MS) return 0;

    const first = samples[0];
    const dt = (last.t - first.t) / 1000;
    if (dt < 0.008) return 0;

    const rawVx = (last.x - first.x) / dt;
    return Math.max(-3500, Math.min(3500, rawVx));
  };

  // Unified native touch & mouse drag lifecycle for zero-lag 1:1 tracking
  useEffect(() => {
    const track = trackRef.current;
    if (!track || reviews.length <= 1) return;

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
      const { wrappedX } = wrapTrackX(x.get());
      x.set(wrappedX);

      const baseIndex = Math.max(
        0,
        Math.min(
          Math.round(-wrappedX / slideStepRef.current),
          extendedCountRef.current - 1,
        ),
      );

      gestureRef.current = {
        active: true,
        source,
        id,
        startX: clientX,
        startY: clientY,
        startTrackX: wrappedX,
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
          handleHoldRelease();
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

      const deltaFromAnchor = clientX - gesture.startX;
      const rawNextX = gesture.startTrackX + deltaFromAnchor;
      const { wrappedX, shift } = wrapTrackX(rawNextX);

      if (shift !== 0) {
        gesture.startTrackX += shift;
        const step = slideStepRef.current;
        if (step > 0) {
          gesture.baseIndex -= Math.round(shift / step);
        }
      }

      x.set(wrappedX);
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
      if (step <= 0 || reviewCountRef.current <= 1) return;

      const vx = getReleaseVelocity(samples);
      const { wrappedX: currentX, shift } = wrapTrackX(x.get());
      if (shift !== 0) x.set(currentX);

      const adjustedStartX = startTrackX + shift;
      const adjustedBaseIndex = baseIndex - Math.round(shift / step);
      const dragDelta = currentX - adjustedStartX;
      const sampleDelta =
        samples.length >= 2
          ? samples[samples.length - 1].x - samples[0].x
          : dragDelta;
      const effectiveDelta =
        Math.abs(sampleDelta) > Math.abs(dragDelta) ? sampleDelta : dragDelta;
      const floatIndex = -currentX / step;
      const displacement = floatIndex - adjustedBaseIndex;

      let targetIndex = Math.round(floatIndex);

      if (targetIndex === adjustedBaseIndex) {
        if (
          (displacement > DISTANCE_THRESHOLD_RATIO && vx <= 120) ||
          (vx < -VELOCITY_THRESHOLD && effectiveDelta < -MIN_FLICK_DISTANCE)
        ) {
          targetIndex = adjustedBaseIndex + 1;
        } else if (
          (displacement < -DISTANCE_THRESHOLD_RATIO && vx >= -120) ||
          (vx > VELOCITY_THRESHOLD && effectiveDelta > MIN_FLICK_DISTANCE)
        ) {
          targetIndex = adjustedBaseIndex - 1;
        }
      } else if (
        targetIndex > adjustedBaseIndex &&
        vx > VELOCITY_THRESHOLD
      ) {
        // User flicked back right to cancel forward drag
        targetIndex = adjustedBaseIndex;
      } else if (
        targetIndex < adjustedBaseIndex &&
        vx < -VELOCITY_THRESHOLD
      ) {
        // User flicked back left to cancel backward drag
        targetIndex = adjustedBaseIndex;
      }

      if (targetIndex !== adjustedBaseIndex) {
        setExpandedId(null);
      }

      animateToIndex(targetIndex, "spring", vx);
    };

    // Touch handlers (dedicated for fluid iOS/Android swipe feel)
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

    // Pointer handlers (mouse & pen; touch is handled above)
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
  }, [
    loading,
    reviews.length,
    animateToIndex,
    handleHoldRelease,
    scheduleSuppressClick,
    stopActiveAnimation,
    wrapTrackX,
    x,
  ]);

  const toggleReadMore = (id: string | number) => {
    if (suppressClickRef.current) return;
    if (expandedId === id) {
      setExpandedId(null);
      setIsPaused(false);
    } else {
      setExpandedId(id);
      setIsPaused(true);
    }
  };

  const handleDoubleClick = () => {
    if (suppressClickRef.current || isDragging) return;
    holdTimeoutRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      setIsPaused(true);
    }, 120);
  };

  const handleImageLoad = (id: string | number) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const totalSlides = reviews.length;
  const currentSlide = totalSlides > 0 ? activeRealIndex + 1 : 0;

  return (
    <section
      ref={containerRef}
      className="py-8 md:py-12 lg:py-16 flex justify-center px-2 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="w-full flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* LEFT */}
        <div className="w-full lg:w-1/3 px-2 sm:px-4">
          <AccentHeader text="Testimonials" className="mb-4" />

          <div className="overflow-hidden">
            <h1
              className={`reviews-heading-cue slide-text-left ${SECTION_HEADING_CLASSES} transform-gpu will-change-[transform,clip-path,opacity]`}
            >
              What others{" "}
              <span className="text-[var(--google-green)]">say</span>
            </h1>
          </div>

          <div className="overflow-hidden">
            <p className="slide-text-left mt-4 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm transform-gpu will-change-[transform,clip-path,opacity]">
              I&apos;ve worked with some amazing people over the years. Here&apos;s what
              they have to say about working with me.
            </p>
          </div>

          <div className="hidden md:flex mt-6">
            <LeaveReview />
          </div>

          <div className="mt-8 hidden lg:flex">
            <BuddySeat id="reviews" spotSize={76} />
          </div>
        </div>

        {/* RIGHT - CONNECTED SLIDING CAROUSEL */}
        <div
          ref={trackWrapperRef}
          className="w-full lg:w-2/3 px-0 sm:px-4 overflow-hidden"
        >
          {loading || reviews.length === 0 ? (
            <ReviewSkeleton />
          ) : (
            <>
              <motion.div
                ref={trackRef}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                style={{
                  gap: `${CARD_GAP}px`,
                  x,
                  touchAction: "pan-y",
                  WebkitUserSelect: "none",
                  WebkitTouchCallout: "none",
                  userSelect: "none",
                }}
                className="flex items-stretch touch-pan-y select-none cursor-grab active:cursor-grabbing will-change-transform"
              >
                {extendedReviews.map((card, idx) => {
                  const isActive = idx === virtualIndex;
                  const words = card.review ? card.review.split(" ") : [];
                  const shortText = words.slice(0, WORD_LIMIT).join(" ");
                  const isExpanded = isActive && expandedId === card.id;

                  return (
                    <div
                      key={`${card.id}-${idx}`}
                      onDoubleClick={handleDoubleClick}
                      onMouseUp={handleHoldRelease}
                      onMouseLeave={handleHoldRelease}
                      onTouchEnd={handleHoldRelease}
                      className="w-full flex-shrink-0 border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/50 rounded-lg min-h-75 md:min-h-59 overflow-hidden"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center p-2 sm:p-6">
                        <div className="relative mb-4 sm:mb-0 sm:mr-6 w-[88px] h-[88px] flex-shrink-0">
                          <svg className="absolute w-full h-full rotate-[-90deg]">
                            <circle
                              cx="44"
                              cy="44"
                              r={RADIUS}
                              fill="none"
                              stroke="var(--bg-main)"
                              strokeWidth="3"
                            />
                            {isActive && (
                              <motion.circle
                                key={`progress-${activeRealIndex}-${isPaused}`}
                                cx="44"
                                cy="44"
                                r={RADIUS}
                                fill="none"
                                stroke="var(--google-green)"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={CIRCUMFERENCE}
                                initial={{ strokeDashoffset: CIRCUMFERENCE }}
                                animate={{
                                  strokeDashoffset:
                                    isPaused || isDragging ? CIRCUMFERENCE : 0,
                                }}
                                transition={{
                                  duration:
                                    isPaused || isDragging
                                      ? 0
                                      : SLIDE_DURATION / 1000,
                                  ease: "linear",
                                }}
                              />
                            )}
                          </svg>

                          {card.image_url &&
                          card.image_url.startsWith("http") &&
                          card.id !== undefined ? (
                            <div className="h-16 w-16 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              {!loadedImages[card.id] && (
                                <div className="absolute inset-0 rounded-full p-1 bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-2 border-[var(--border-light)]/70 animate-pulse flex justify-center items-center">
                                  <User />
                                </div>
                              )}

                              <img
                                loading="lazy"
                                draggable={false}
                                src={card.image_url}
                                alt={card.name}
                                onLoad={() => handleImageLoad(card.id)}
                                className={`h-16 w-16 rounded-full object-cover z-10 border border-[var(--border-light)]/50 transition-opacity duration-500 ${
                                  loadedImages[card.id]
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                              />
                            </div>
                          ) : (
                            <div className="h-16 w-16 flex items-center justify-center rounded-full border border-[var(--border-light)]/70 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              <User
                                size={26}
                                className="text-[var(--text-secondary)]"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex-1">
                          <h1 className="font-semibold text-lg sm:text-xl">
                            {card.name}
                          </h1>
                          <p className="text-sm opacity-70 mt-1">{card.role}</p>
                        </div>
                      </div>

                      <p className="px-2 sm:px-6 pb-4 sm:pb-6 text-sm text-justify">
                        {isExpanded ? card.review : shortText}
                        {words.length > WORD_LIMIT && card.id !== undefined && (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleReadMore(card.id);
                            }}
                            className="cursor-pointer text-[var(--google-blue)] font-medium ml-1"
                          >
                            {isExpanded ? " read less" : " ...read more"}
                          </span>
                        )}
                      </p>
                    </div>
                  );
                })}
              </motion.div>

              <div className="mt-6 flex justify-between items-start sm:items-center gap-4 px-2 sm:px-4">
                <button
                  onClick={() =>
                    window.open(
                      "https://www.linkedin.com/in/joydeep-paul-06b37926a",
                      "_blank",
                    )
                  }
                  className="flex items-center gap-2 border-b pb-1 text-sm hover:text-[var(--google-blue)] text-[var(--text-secondary)]/70 whitespace-nowrap"
                >
                  Check it out on LinkedIn
                  <ArrowUp className="w-4 h-4 rotate-45" />
                </button>

                <div className="flex items-center gap-10">
                  <div className="text-sm tracking-wider text-[var(--text-secondary)]/70">
                    <span className="font-medium text-[var(--text-main)]">
                      {String(currentSlide).padStart(2, "0")}
                    </span>
                    {" / "}
                    <span>{String(totalSlides).padStart(2, "0")}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="md:hidden justify-center flex">
          <LeaveReview />
        </div>
      </div>
    </section>
  );
};

export default Reviews;
