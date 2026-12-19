"use client";

import React, { useEffect, useState, useRef, useMemo } from "react";
import { ArrowUp, User } from "lucide-react";
import { easeInOut, motion, PanInfo } from "framer-motion";
import ReviewSkeleton from "./ReviewSkeleton";
import LeaveReview from "./LeaveReview";
import { supabase } from "../supabaseClient";
import { SECTION_HEADING_CLASSES } from "@/components/ui";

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

const SLIDE_DURATION = 10000; // Pause duration while circle completes (ms)
const TRANSITION_DURATION = 0.65; // Card slide duration (s)
const CARD_GAP = 20; // px gap between connected cards
const RADIUS = 36;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const WORD_LIMIT = 35;

const Reviews: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackWrapperRef = useRef<HTMLDivElement | null>(null);

  const [loadedImages, setLoadedImages] = useState<
    Record<string | number, boolean>
  >({});
  // Virtual index inside extendedReviews (1 = first real review)
  const [virtualIndex, setVirtualIndex] = useState<number>(1);
  const [isInstantJump, setIsInstantJump] = useState<boolean>(false);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [reviews, setReviews] = useState<Review[]>([]);

  const holdTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoldingRef = useRef<boolean>(false);

  // Clone last card at start and first card at end for seamless right-to-left looping
  const extendedReviews = useMemo(() => {
    if (reviews.length === 0) return [];
    if (reviews.length === 1) return reviews;
    return [reviews[reviews.length - 1], ...reviews, reviews[0]];
  }, [reviews]);

  const hasClones = reviews.length > 1;

  // Map virtualIndex back to real 0-based review index
  const activeRealIndex = useMemo(() => {
    if (reviews.length === 0) return 0;
    if (!hasClones) return 0;
    if (virtualIndex === 0) return reviews.length - 1;
    if (virtualIndex === extendedReviews.length - 1) return 0;
    return virtualIndex - 1;
  }, [virtualIndex, reviews.length, hasClones, extendedReviews.length]);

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
        setReviews(data as Review[]);
        setVirtualIndex(data.length > 1 ? 1 : 0);
      }

      setLoading(false);
    };

    fetchReviews();
  }, []);

  // Auto-advance after circle finishes filling (SLIDE_DURATION)
  useEffect(() => {
    if (isPaused || isDragging || reviews.length <= 1) return;

    const timer = setTimeout(() => {
      setIsInstantJump(false);
      setExpandedId(null);
      setVirtualIndex((prev) => prev + 1);
    }, SLIDE_DURATION);

    return () => clearTimeout(timer);
  }, [virtualIndex, isPaused, isDragging, reviews.length]);

  // Handle seamless wrap-around once slide transition into a cloned card finishes
  const handleSlideComplete = () => {
    if (!hasClones) return;

    if (virtualIndex === extendedReviews.length - 1) {
      setIsInstantJump(true);
      setVirtualIndex(1);
    } else if (virtualIndex === 0) {
      setIsInstantJump(true);
      setVirtualIndex(reviews.length);
    }
  };

  // Re-enable smooth animation on the next frame after an instant clone reset
  useEffect(() => {
    if (!isInstantJump) return;
    const raf = requestAnimationFrame(() => {
      setIsInstantJump(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [isInstantJump]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    setIsDragging(false);
    setIsPaused(false);

    if (reviews.length <= 1) return;

    const offsetThreshold = 50;
    const velocityThreshold = 300;
    const { offset, velocity } = info;

    setIsInstantJump(false);
    setExpandedId(null);

    if (offset.x < -offsetThreshold || velocity.x < -velocityThreshold) {
      // Swiped left -> bring next card from right
      setVirtualIndex((prev) => Math.min(prev + 1, extendedReviews.length - 1));
    } else if (offset.x > offsetThreshold || velocity.x > velocityThreshold) {
      // Swiped right -> bring previous card from left
      setVirtualIndex((prev) => Math.max(prev - 1, 0));
    }
  };

  const toggleReadMore = (id: string | number) => {
    if (expandedId === id) {
      setExpandedId(null);
      setIsPaused(false);
    } else {
      setExpandedId(id);
      setIsPaused(true);
    }
  };

  const handleDoubleClick = () => {
    holdTimeoutRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      setIsPaused(true);
    }, 120);
  };

  const handleHoldRelease = () => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
    }
    if (isHoldingRef.current) {
      isHoldingRef.current = false;
      setIsPaused(false);
    }
  };

  const handleImageLoad = (id: string | number) => {
    setLoadedImages((prev) => ({ ...prev, [id]: true }));
  };

  const totalSlides = reviews.length;
  const currentSlide = totalSlides > 0 ? activeRealIndex + 1 : 0;

  return (
    <div
      ref={containerRef}
      className="py-8 md:py-12 lg:py-16 flex justify-center px-2 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="w-full flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* LEFT */}
        <div className="w-full lg:w-1/3 px-2 sm:px-4">
          <div className="inline-flex mb-4 items-center gap-2.5 overflow-hidden">
            {/* 4-color Google anchor bar */}
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
            </div>

            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
              Testimonials
            </span>
          </div>

          <div className="overflow-hidden">
            <h1
              className={`slide-text-left ${SECTION_HEADING_CLASSES} transform-gpu will-change-[transform,clip-path,opacity]`}
            >
              What others{" "}
              <span className="text-[var(--accent-primary)]">say</span>
            </h1>
          </div>

          <div className="overflow-hidden">
            <p className="slide-text-left mt-4 max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm transform-gpu will-change-[transform,clip-path,opacity]">
              I've worked with some amazing people over the years. Here's what
              they have to say about working with me.
            </p>
          </div>

          <div className="hidden md:flex mt-6">
            <LeaveReview />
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
                drag={reviews.length > 1 ? "x" : false}
                dragElastic={0.18}
                dragMomentum={false}
                onDragStart={() => {
                  setIsDragging(true);
                  setIsPaused(true);
                }}
                onDragEnd={handleDragEnd}
                animate={{
                  x: `calc(-${virtualIndex * 100}% - ${virtualIndex * CARD_GAP}px)`,
                }}
                transition={
                  isInstantJump
                    ? { duration: 0 }
                    : {
                        type: "tween",
                        duration: TRANSITION_DURATION,
                        ease: easeInOut,
                      }
                }
                onAnimationComplete={handleSlideComplete}
                style={{ gap: `${CARD_GAP}px` }}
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
                                key={`progress-${virtualIndex}-${isPaused}`}
                                cx="44"
                                cy="44"
                                r={RADIUS}
                                fill="none"
                                stroke="var(--accent-primary)"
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
                                <div className="absolute inset-0 rounded-full p-1 bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-2 border-[var(--accent-primary)] animate-pulse flex justify-center items-center">
                                  <User />
                                </div>
                              )}

                              <img
                                loading="lazy"
                                draggable={false}
                                src={card.image_url}
                                alt={card.name}
                                onLoad={() => handleImageLoad(card.id)}
                                className={`h-16 w-16 rounded-full object-cover z-10 border border-[var(--border-light)] transition-opacity duration-500 ${
                                  loadedImages[card.id]
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                              />
                            </div>
                          ) : (
                            <div className="h-16 w-16 flex items-center justify-center rounded-full border border-[var(--border-light)] absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                              <User
                                size={26}
                                className="text-[var(--accent-primary)]"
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
                            className="cursor-pointer text-[var(--accent-primary)] font-medium ml-1"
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
                  className="flex items-center gap-2 border-b pb-1 text-sm hover:text-[var(--accent-primary)] text-[var(--text-secondary)]/70 whitespace-nowrap"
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
    </div>
  );
};

export default Reviews;
