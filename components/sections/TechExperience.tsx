"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { libraries } from "@/data/techExperience";
import { Button, SECTION_HEADING_CLASSES } from "@/components/ui";
import AccentHeader from "../ui/AccentHeader";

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
            <AccentHeader
              text="Technical Stack"
              blueWidth="4px"
              redWidth="4px"
              yellowWidth="4px"
              greenWidth="4px"
            />

            <h2 className={SECTION_HEADING_CLASSES}>
              Technologies I{" "}
              <span className="text-[var(--google-blue)]">build</span> with.
            </h2>

            <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Core frameworks, runtimes, animation engines, and backend tools I
              use to ship reliable, responsive products.
            </p>

            {showAll && (
              <div className="hidden h-100 items-center justify-center rounded-sm border border-[var(--border-light)] bg-[var(--bg-secondary)]/55 md:flex">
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

                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.96 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-sm border border-[var(--border-subtle)]/40 bg-[var(--bg-secondary)]/40 p-4 sm:p-5">
                        {/* Top Row: Icon + Index */}
                        <div className="relative z-10 flex items-start justify-between gap-2">
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--border-light)] bg-[var(--bg-main)]"
                            style={{ color: item.accentColor }}
                          >
                            <Icon className="text-lg" aria-hidden="true" />
                          </div>

                          <span className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)]/60">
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
                        <div className="relative z-10 mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-light)]/50 pt-2">
                          <div className="rounded-sm text-[10px] text-[var(--text-secondary)]">
                            {item.category}
                          </div>

                          <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--text-secondary)]/50">
                            CORE
                          </span>
                        </div>
                      </div>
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
