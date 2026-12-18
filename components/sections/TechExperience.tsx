"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { libraries } from "@/data/techExperience";
import { Card, Button, SECTION_HEADING_CLASSES } from "@/components/ui";

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

const TechExperience: React.FC = () => {
  const [showAll, setShowAll] = useState(false);
  const visibleLibraries = showAll ? libraries : libraries.slice(0, 6);

  const toggleButton = libraries.length > 6 && (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => setShowAll((prev) => !prev)}
      className="gap-2 rounded-sm border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/60 px-4 py-3 hover:border-[var(--google-blue)]/50"
    >
      <span>{showAll ? "Show Less" : "View All Technologies"}</span>
      <motion.span
        animate={{ rotate: showAll ? 180 : 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex"
      >
        <ArrowUpRight className="h-3.5 w-3.5" />
      </motion.span>
    </Button>
  );

  return (
    <section className="w-full py-12 transition-colors duration-300 sm:py-16 md:py-20">
      <div className="mx-auto max-w-[1440px] px-4">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: sticky only when expanded */}
          <div
            className={`space-y-4 lg:col-span-5 ${
              showAll ? "lg:sticky lg:top-24" : ""
            }`}
          >
            <div className="inline-flex items-center gap-2.5 overflow-hidden">
              {/* 4-color Google anchor bar */}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
                <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
                <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
                <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
              </div>

              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
                Tech Experience
              </span>
            </div>

            <h2 className={SECTION_HEADING_CLASSES}>
              Technologies I{" "}
              <span className="text-[var(--google-blue)]">build</span> with.
            </h2>

            <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Core frameworks, runtimes, animation engines, and backend tools I
              use to ship reliable, responsive products.
            </p>

            {showAll && (
              <div className="hidden h-100 items-center justify-center rounded-sm bg-[var(--bg-secondary)]/55 md:flex">
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[var(--text-main)]/55">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
                  Coming Soon
                </span>
              </div>
            )}

            {/* Desktop Button (lg and up) */}
            {libraries.length > 6 && (
              <div className="hidden space-y-4 pt-2 lg:block">
                <div>{toggleButton}</div>


              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7">
            <motion.div
              layout
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
            >
              <AnimatePresence mode="popLayout">
                {visibleLibraries.map((item, index) => {
                  const Icon = item.icon;
                  const accentStart = item.accentColor || GOOGLE_PARTNERS[0];
                  const accentEnd =
                    GOOGLE_PARTNERS[(index + 1) % GOOGLE_PARTNERS.length];

                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.96 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Card className="group relative flex h-full flex-col justify-between overflow-hidden rounded-sm border-transparent bg-[var(--bg-secondary)]/55 p-4 transition-all duration-300 sm:p-5">
                        {/* Soft Google-tinted ambient glow on hover */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25"
                          style={{
                            background: `radial-gradient(circle, ${accentStart}, transparent 70%)`,
                          }}
                        />

                        {/* Expanding Top Accent Line */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 transition-all duration-300 ease-out group-hover:w-full"
                          style={{
                            background: `linear-gradient(90deg, ${accentStart}, ${accentEnd})`,
                          }}
                        />

                        {/* L-Shaped Corner Borders */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                          style={{ borderColor: accentStart }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                          style={{ borderColor: accentEnd }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                          style={{ borderColor: accentStart }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                          style={{ borderColor: accentEnd }}
                        />

                        {/* Top Row: Icon + Index */}
                        <div className="relative z-10 flex items-start justify-between gap-2">
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-sm bg-[var(--bg-main)]/85 transition-transform duration-300 group-hover:scale-105"
                            style={{
                              color: accentStart,
                              boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${accentStart} 25%, transparent)`,
                            }}
                          >
                            <Icon className="text-lg" aria-hidden="true" />
                          </div>

                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-main)]/75 px-2 py-0.5 font-mono text-[10px] tracking-wider text-[var(--text-secondary)]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: accentEnd }}
                            />
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Middle Row: Title */}
                        <div className="relative z-10 mt-5 space-y-1.5">
                          <h3 className="text-sm font-semibold text-[var(--text-main)]">
                            {item.name}
                          </h3>
                        </div>

                        {/* Bottom Row: Category Badge + Subtle Telemetry Cue */}
                        <div className="relative z-10 mt-4 flex items-center justify-between gap-2 pt-2.5">
                          <div className="inline-flex items-center gap-1.5 rounded-sm text-[10px] text-[var(--text-secondary)]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: accentStart }}
                            />
                            <span>{item.category}</span>
                          </div>

                          <span
                            className="font-mono text-[9px] uppercase tracking-widest transition-transform duration-300 group-hover:translate-x-0.5"
                            style={{ color: accentStart }}
                          >
                            CORE →
                          </span>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            {/* Mobile & Tablet Button (below cards, centered) */}
            {libraries.length > 6 && (
              <div className="mt-8 flex flex-col items-center gap-4 lg:hidden">
                {toggleButton}
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
                  <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
                  <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
                  <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechExperience;
