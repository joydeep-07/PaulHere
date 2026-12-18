"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { FiChevronRight, FiArrowRight, FiCode, FiX } from "react-icons/fi";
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
  SECTION_HEADING_CLASSES,
  SECTION_SUBHEADING_CLASSES,
} from "@/components/ui";
import FrontendBanner from "@/components/banner/FrontendBanner";
import BackendBanner from "@/components/banner/BackendBanner";
import AiBanner from "@/components/banner/AiBanner";
import DatabaseBanner from "@/components/banner/DatabaseBanner";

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

gsap.registerPlugin(ScrollTrigger);

const slideVariants: Variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? "100%" : "-100%",
    opacity: 1,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? "-100%" : "100%",
    opacity: 1,
  }),
};

const Featured: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("frontend");
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioCategory | null>(null);
  const [direction, setDirection] = useState<number>(1);

  const sectionRef = useRef<HTMLElement | null>(null);
  const activeIndicatorRef = useRef<HTMLDivElement | null>(null);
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
  const selectedAccent = selectedCategory
    ? CATEGORY_ACCENTS[selectedCategory.id]
    : "var(--google-blue)";

  const ActiveBanner = BANNER_COMPONENTS[activeItem.id];
  const SelectedBanner = selectedCategory
    ? BANNER_COMPONENTS[selectedCategory.id]
    : null;

  const handleCategoryChange = (newId: CategoryId) => {
    if (newId === activeCategory) return;
    const newIndex = CATEGORIES.findIndex((item) => item.id === newId);
    setDirection(newIndex > activeIndex ? 1 : -1);
    setActiveCategory(newId);

    const tabEl = mobileTabRefs.current[newId];
    if (tabEl) {
      tabEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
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
        <div className="mb-10 max-w-3xl lg:mb-16">
          <div className="inline-flex mb-4 items-center gap-2.5 overflow-hidden">
            {/* 4-color Google anchor bar */}
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
            </div>

            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
              Featured
            </span>
          </div>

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
                style={{ color: "var(--google-blue)" }}
              >
                modern products.
              </span>
            </div>
          </h2>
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
            className="relative col-span-3 h-[400px] overflow-hidden rounded-sm"
            style={{ backgroundColor: "var(--bg-secondary)" }}
          >
            <div className="feat-image-wrap relative h-full w-full overflow-hidden">
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={activeItem.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 260, damping: 28 },
                    opacity: { duration: 0.2 },
                  }}
                  className="group absolute inset-0 h-full w-full cursor-pointer overflow-hidden"
                  style={{ backgroundColor: "var(--bg-secondary)" }}
                  onClick={() => setSelectedCategory(activeItem)}
                >
                  <div className="feat-image-inner absolute inset-0 h-full w-full">
                    <ActiveBanner className="h-full w-full" />
                  </div>

                  <div className="absolute right-8 bottom-8 left-8 z-10">
                    <div className="flex items-end justify-between gap-6">
                      <div className="max-w-2xl">
                        <div className="mt-4 flex items-center gap-2">
                          <Layers
                            size={15}
                            className="shrink-0"
                            style={{ color: activeAccent }}
                          />
                          <span className="text-sm text-white">
                            {activeItem.location}
                          </span>
                        </div>
                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white">
                          {activeItem.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCategory(activeItem);
                        }}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-all duration-300 hover:translate-x-1"
                        style={{ backgroundColor: activeAccent }}
                        aria-label="View category details"
                      >
                        <FiArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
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
            className="feat-mobile-card relative h-[300px] w-full overflow-hidden rounded-sm border sm:h-[340px]"
            style={{ borderColor: "var(--border-light)" }}
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={activeItem.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 260, damping: 28 },
                  opacity: { duration: 0.2 },
                }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (
                    info.offset.x < -50 &&
                    activeIndex < CATEGORIES.length - 1
                  ) {
                    handleCategoryChange(CATEGORIES[activeIndex + 1].id);
                  } else if (info.offset.x > 50 && activeIndex > 0) {
                    handleCategoryChange(CATEGORIES[activeIndex - 1].id);
                  }
                }}
                onClick={() => setSelectedCategory(activeItem)}
                className="group absolute inset-0 h-full w-full cursor-pointer overflow-hidden rounded-sm"
                style={{ backgroundColor: "var(--bg-secondary)" }}
              >
                <div className="pointer-events-none h-full w-full">
                  <ActiveBanner className="h-full w-full" />
                </div>

                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 94%, transparent) 0%, color-mix(in srgb, var(--bg-main) 55%, transparent) 50%, transparent 100%)",
                  }}
                />

                <div className="absolute top-4 right-4 left-4 z-10 flex items-start justify-between">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md"
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--bg-main) 78%, transparent)",
                      borderColor: "var(--border-light)",
                      color: "var(--text-main)",
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: activeAccent }}
                      aria-hidden="true"
                    />
                    {activeItem.count}
                  </span>

                  <span
                    className="rounded-full px-2 py-0.5 text-xs tracking-widest backdrop-blur-sm"
                    style={{
                      backgroundColor:
                        "color-mix(in srgb, var(--bg-main) 72%, transparent)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    0{activeIndex + 1}/0{CATEGORIES.length}
                  </span>
                </div>

                <div className="absolute right-5 bottom-5 left-5 z-10">
                  <p
                    className="mb-1.5 text-[9px] uppercase tracking-[0.2em]"
                    style={{ color: activeAccent }}
                  >
                    Featured engineering track
                  </p>

                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <h3
                        className={SECTION_SUBHEADING_CLASSES}
                        style={{ color: "var(--text-main)" }}
                      >
                        {activeItem.title}
                      </h3>

                      <p
                        className="mt-1.5 line-clamp-2 max-w-[95%] text-xs leading-relaxed sm:text-sm"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {activeItem.description}
                      </p>
                    </div>

                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: activeAccent }}
                    >
                      <ChevronRight size={15} />
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-col items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
            </div>
            <p
              className="px-2 text-center text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore selected projects, architectures, and tools across core
              software engineering domains.
            </p>
          </div>
        </div>
      </div>

      {/* DRAWER */}
      <AnimatePresence>
        {selectedCategory && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCategory(null)}
              className="fixed inset-0 z-50 backdrop-blur-sm"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--bg-main) 65%, rgba(0, 0, 0, 0.5))",
              }}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-lg flex-col border-l"
              style={{
                backgroundColor: "var(--bg-main)",
                borderColor: "var(--border-light)",
              }}
            >
              {/* 4-color solid top border (no gradient) */}
              <div
                aria-hidden="true"
                className="grid h-[3px] w-full grid-cols-4"
              >
                <span className="bg-[var(--google-blue)]" />
                <span className="bg-[var(--google-red)]" />
                <span className="bg-[var(--google-yellow)]" />
                <span className="bg-[var(--google-green)]" />
              </div>

              <div
                className="flex items-center justify-between border-b p-4"
                style={{ borderColor: "var(--border-light)" }}
              >
                <span
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em]"
                  style={{ color: selectedAccent }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: selectedAccent }}
                    aria-hidden="true"
                  />
                  Track overview
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border"
                  style={{
                    borderColor: "var(--border-light)",
                    color: "var(--text-main)",
                  }}
                >
                  <FiX size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 md:p-6">
                <div
                  className="relative mb-7 h-64 overflow-hidden rounded-sm border"
                  style={{
                    backgroundColor: "var(--bg-secondary)",
                    borderColor: "var(--border-light)",
                  }}
                >
                  {SelectedBanner && (
                    <SelectedBanner className="h-full w-full" />
                  )}
                </div>
                <p
                  className="mb-2 text-xs uppercase tracking-[0.16em]"
                  style={{ color: selectedAccent }}
                >
                  {selectedCategory.count}
                </p>
                <h2
                  className={`${SECTION_SUBHEADING_CLASSES} mb-4`}
                  style={{ color: "var(--text-main)" }}
                >
                  {selectedCategory.title}
                </h2>
                <div className="mb-6 flex items-center gap-2">
                  <FiCode size={14} style={{ color: selectedAccent }} />
                  <span
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {selectedCategory.location}
                  </span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {selectedCategory.description}
                </p>
                <div className="mt-8 rounded-sm">
                  <p
                    className="mb-2 text-xs font-semibold uppercase tracking-[0.15em]"
                    style={{ color: "var(--text-main)" }}
                  >
                    Deep dive into this track
                  </p>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Inspect live builds, architecture notes, and source
                    repositories matching this engineering focus.
                  </p>
                </div>
              </div>
              <div
                className="border-t px-4 py-6"
                style={{ borderColor: "var(--border-light)" }}
              >
                <button
                  type="button"
                  className="w-full rounded-sm py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
                  style={{
                    backgroundColor: selectedAccent,
                  }}
                >
                  Explore more projects
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Featured;
