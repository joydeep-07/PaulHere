"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { libraries } from "@/data/techExperience";
import { Card, Button, SECTION_HEADING_CLASSES } from "@/components/ui";

const TechExperience: React.FC = () => {
  const [showAll, setShowAll] = useState(false);
  const visibleLibraries = showAll ? libraries : libraries.slice(0, 6);

  const toggleButton = libraries.length > 6 && (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => setShowAll((prev) => !prev)}
      className="gap-2 rounded-full py-3 px-4"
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
      <div className="max-w-8xl mx-auto px-4 md:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16 items-start">
          {/* Left Column: sticky only when expanded */}
          <div
            className={`lg:col-span-5 space-y-4 ${
              showAll ? "lg:sticky lg:top-24" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)]">
                Technical Stack
              </span>
              <span className="h-px w-10 bg-[var(--accent-primary)]" />
            </div>

            <h2 className={SECTION_HEADING_CLASSES}>
              Technologies I{" "}
              <span className="text-[var(--accent-primary)]">build</span> with.
            </h2>

            <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Core frameworks, runtimes, animation engines, and backend tools I
              use to ship reliable, responsive products.
            </p>

            {showAll == true && (
              <div className="border border-[var(--border-light)] rounded-sm h-100 items-center justify-center hidden md:flex">
               <h1 className="uppercase text-xs text-[var(--text-main)]/50 " >Coming Soon</h1>
              </div>
            )}

            {/* Desktop Button (lg and up) */}
            {libraries.length > 6 && (
              <div className="hidden pt-2 lg:block">{toggleButton}</div>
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
                      <Card className="group relative h-full overflow-hidden rounded-sm p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:border-[var(--accent-primary)]/40">
                        {/* Expanding Top Accent Line */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 bg-[var(--accent-primary)] transition-all duration-300 ease-out group-hover:w-full"
                        />

                        {/* L-Shaped Corner Borders */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 border-[var(--accent-primary)]/50 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:border-[var(--accent-primary)]"
                        />

                        {/* Top Row: Icon + Index */}
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--border-light)] bg-[var(--bg-main)] transition-transform duration-300 group-hover:scale-105"
                            style={{ color: item.accentColor }}
                          >
                            <Icon className="text-lg" aria-hidden="true" />
                          </div>

                          <span className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)]/60 transition-colors group-hover:text-[var(--accent-primary)]">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Middle Row: Title + Optional Summary */}
                        <div className="mt-5 space-y-1.5">
                          <h3 className="text-sm font-semibold text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-primary)]">
                            {item.name}
                          </h3>
                        </div>

                        {/* Bottom Row: Category Badge + Subtle Telemetry Cue */}
                        <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-light)]/50">
                          <div className="rounded-sm text-[10px]">
                            {item.category}
                          </div>

                          <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--text-secondary)]/50 transition-colors group-hover:text-[var(--text-main)]">
                            CORE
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
              <div className="mt-8 flex justify-center lg:hidden">
                {toggleButton}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechExperience;
