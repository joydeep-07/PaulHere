"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { FiChevronRight, FiArrowRight, FiMapPin, FiX } from "react-icons/fi";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

export interface PropertyCategory {
  id: "office" | "warehouse" | "land" | "coworking";
  title: string;
  count: string;
  location: string;
  description: string;
  image: string;
}

const CATEGORIES: readonly PropertyCategory[] = [
  {
    id: "office",
    title: "Office Spaces",
    count: "4000+ properties",
    location: "Prime business locations",
    description:
      "Modern office spaces designed for startups, established businesses, and growing teams.",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200",
  },
  {
    id: "warehouse",
    title: "Warehouse Spaces",
    count: "1000+ properties",
    location: "Industrial & logistics hubs",
    description:
      "Strategically located warehouses built for storage, logistics, distribution, and operations.",
    image:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1200",
  },
  {
    id: "land",
    title: "Land Plots",
    count: "2000+ properties",
    location: "Commercial development areas",
    description:
      "Commercial and industrial land plots suitable for your next development or investment.",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1200",
  },
  {
    id: "coworking",
    title: "Co-working Spaces",
    count: "800+ properties",
    location: "Business & startup communities",
    description:
      "Flexible workspaces with modern amenities for freelancers, startups, remote teams, and growing businesses.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80&w=1200",
  },
] as const;

type CategoryId = PropertyCategory["id"];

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
  const [activeCategory, setActiveCategory] = useState<CategoryId>("office");
  const [selectedProperty, setSelectedProperty] =
    useState<PropertyCategory | null>(null);
  const [direction, setDirection] = useState<number>(1);

  const sectionRef = useRef<HTMLElement | null>(null);
  const activeIndicatorRef = useRef<HTMLDivElement | null>(null);
  const categoryRefs = useRef<Record<CategoryId, HTMLDivElement | null>>({
    office: null,
    warehouse: null,
    land: null,
    coworking: null,
  });

  const activeIndex = useMemo(
    () => CATEGORIES.findIndex((item) => item.id === activeCategory),
    [activeCategory],
  );

  const activeProperty: PropertyCategory =
    CATEGORIES[activeIndex] ?? CATEGORIES[0];

  const handleCategoryChange = (newId: CategoryId) => {
    const newIndex = CATEGORIES.findIndex((item) => item.id === newId);
    setDirection(newIndex > activeIndex ? 1 : -1);
    setActiveCategory(newId);
  };

  // Active Category Indicator Animation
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

      // Initial States Setup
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

      gsap.set(".feat-image-inner", {
        scale: 1.2,
      });

      gsap.set(".feat-mobile-card", {
        y: 40,
        opacity: 0,
      });

      // Orchestrated Entrance Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 65%",
          toggleActions: "play none none reverse",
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
          },
          "-=0.6",
        )
        .to(
          ".feat-image-inner",
          {
            scale: 1,
            duration: 1.5,
            ease: "power3.out",
          },
          "<",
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
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.8",
        );

      // Image Parallax Scroll Effect
      gsap.to(".feat-parallax-bg", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden px-0 md:px-12"
      style={{ backgroundColor: "var(--bg-main)" }}
    >
      <div className="mx-auto">
        {/* Header */}
        <div className="mb-12 max-w-3xl lg:mb-16">
          <div className="mb-4 inline-block overflow-hidden">
            <span
              className="feat-label-reveal inline-flex items-center text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent-primary)" }}
            >
              Property catalog
            </span>
          </div>

          <h2
            className="text-4xl font-light leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
            style={{ color: "var(--text-main)" }}
          >
            <div className="overflow-hidden">
              <span className="feat-heading-line block">
                Find a space that fits
              </span>
            </div>
            <div className="overflow-hidden">
              <span
                className="feat-heading-line block"
                style={{ color: "var(--text-secondary)" }}
              >
                your business.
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
                className="pointer-events-none absolute left-0 z-0 w-full rounded-l-xl"
                style={{
                  borderLeft: "3px solid var(--accent-primary)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              />
              <div className="relative z-10 flex flex-col">
                {CATEGORIES.map((category) => {
                  const isActive = activeCategory === category.id;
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
                            className={`text-base transition-all ${
                              isActive ? "font-semibold" : "font-normal"
                            }`}
                          >
                            {category.title}
                          </h3>
                          <p
                            className="mt-1 text-[11px]"
                            style={{
                              color: isActive
                                ? "var(--accent-primary)"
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
                          style={{ color: "var(--accent-primary)" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT FEATURED PROPERTY */}
          <div className="relative col-span-3 h-[400px] overflow-hidden rounded-sm bg-[var(--bg-main)]">
            <div className="feat-image-wrap relative h-full w-full overflow-hidden">
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={activeProperty.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: "spring", stiffness: 260, damping: 28 },
                    opacity: { duration: 0.2 },
                  }}
                  className="group absolute inset-0 h-full w-full cursor-pointer overflow-hidden rounded-sm bg-zinc-950"
                  onClick={() => setSelectedProperty(activeProperty)}
                >
                  <div className="feat-parallax-bg -mt-[10%] absolute inset-0 h-[120%] w-full will-change-transform">
                    <img
                      src={activeProperty.image}
                      alt={activeProperty.title}
                      className="feat-image-inner absolute inset-0 h-full w-full object-cover transition-transform duration-700"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/20" />
                  <div className="absolute top-5 right-5 left-5 z-10 flex items-start justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-2 text-[11px] font-medium text-white backdrop-blur-md">
                      {activeProperty.count}
                    </span>
                    <span className="text-xs tracking-widest text-white/60">
                      0{activeIndex + 1}/0{CATEGORIES.length}
                    </span>
                  </div>
                  <div className="absolute right-8 bottom-8 left-8 z-10">
                    <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-white/60">
                      Featured property type
                    </p>
                    <div className="flex items-end justify-between gap-6">
                      <div className="max-w-2xl">
                        <h3 className="text-5xl font-medium tracking-tight text-white lg:text-6xl">
                          {activeProperty.title}
                        </h3>
                        <div className="mt-4 flex items-center gap-2">
                          <FiMapPin
                            size={15}
                            className="shrink-0 text-white/70"
                          />
                          <span className="text-sm text-white/60">
                            {activeProperty.location}
                          </span>
                        </div>
                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65">
                          {activeProperty.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProperty(activeProperty);
                        }}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-300 hover:translate-x-1"
                        style={{
                          backgroundColor: "var(--accent-primary)",
                          color: "var(--bg-main)",
                        }}
                        aria-label="View property details"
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
            <p
              className="max-w-sm text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore carefully selected commercial properties across different
              business requirements and locations.
            </p>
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
                          ? "var(--accent-primary)"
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
        <div className="space-y-6 lg:hidden">
          {CATEGORIES.map((category, index) => (
            <div
              key={category.id}
              className="feat-mobile-card group relative aspect-[16/9] cursor-pointer overflow-hidden rounded-sm"
              onClick={() => setSelectedProperty(category)}
            >
              <img
                src={category.image}
                alt={category.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-active:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/10" />

              <div className="absolute top-4 right-4 left-4 z-10 flex items-start justify-between">
                <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
                  {category.count}
                </span>

                <span className="text-xs tracking-widest text-white/50">
                  0{index + 1}/0{CATEGORIES.length}
                </span>
              </div>

              <div className="absolute right-5 bottom-5 left-5 z-10">
                <p className="mb-2 text-[9px] uppercase tracking-[0.2em] text-white/50">
                  Featured property type
                </p>

                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl">
                      {category.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 max-w-[90%] text-xs leading-relaxed text-white/60 sm:text-sm">
                      {category.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center">
                  <span className="text-[10px] uppercase tracking-[0.15em] text-white/35">
                    Tap to explore
                  </span>
                </div>
              </div>
            </div>
          ))}

          <p
            className="px-4 pt-2 text-center text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Explore carefully selected commercial properties across different
            business requirements and locations.
          </p>
        </div>
      </div>

      {/* DRAWER */}
      <AnimatePresence>
        {selectedProperty && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProperty(null)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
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
              <div
                className="flex items-center justify-between border-b p-4"
                style={{ borderColor: "var(--border-light)" }}
              >
                <span
                  className="text-xs font-semibold uppercase tracking-[0.15em]"
                  style={{ color: "var(--accent-primary)" }}
                >
                  Property information
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProperty(null)}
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
                <div className="relative mb-7 h-64 overflow-hidden rounded-sm">
                  <img
                    src={selectedProperty.image}
                    alt={selectedProperty.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  className="mb-2 text-xs uppercase tracking-[0.16em]"
                  style={{ color: "var(--accent-primary)" }}
                >
                  {selectedProperty.count}
                </p>
                <h2
                  className="mb-4 text-3xl font-medium tracking-tight"
                  style={{ color: "var(--text-main)" }}
                >
                  {selectedProperty.title}
                </h2>
                <div className="mb-6 flex items-center gap-2">
                  <FiMapPin
                    size={14}
                    style={{ color: "var(--accent-primary)" }}
                  />
                  <span
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {selectedProperty.location}
                  </span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {selectedProperty.description}
                </p>
                <div className="mt-8 rounded-sm">
                  <p
                    className="mb-2 text-xs font-semibold uppercase tracking-[0.15em]"
                    style={{ color: "var(--text-main)" }}
                  >
                    Looking for a property?
                  </p>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Browse available listings and find a property matching your
                    business requirements.
                  </p>
                </div>
              </div>
              <div
                className="border-t px-4 py-6"
                style={{ borderColor: "var(--border-light)" }}
              >
                <button
                  type="button"
                  className="w-full rounded-sm py-3.5 text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{
                    backgroundColor: "var(--accent-primary)",
                    color: "var(--bg-main)",
                  }}
                >
                  Explore more Properties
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
