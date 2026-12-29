"use client";

import React, { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { DownloadCloud, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { awards } from "@/data/awards";
import { Card, Button, SECTION_HEADING_CLASSES } from "@/components/ui";
import AccentHeader from "@/components/ui/AccentHeader";
import BuddySeat from "@/components/buddy/BuddySeat";

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

const subscribeNoop = () => () => {};

const MilestonesAndResume: React.FC = () => {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const [showModal, setShowModal] = useState(false);

  const confirmDownload = () => {
    const link = document.createElement("a");
    link.href = "/Resume.pdf";
    link.download = "Joydeep_Paul_Resume.pdf";
    link.click();
    setShowModal(false);
  };

  return (
    <>
      <section className="w-full py-16 transition-colors duration-300 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-0">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-20">
            {/* Left Column */}
            <div className="space-y-4 lg:col-span-5 lg:top-24">
              <AccentHeader text="qualification"/>

              <h2 className={SECTION_HEADING_CLASSES}>
                Academic &amp;{" "}
                <span className="text-[var(--google-yellow)]">
                  Professional
                </span>{" "}
                Milestones.
              </h2>

              <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Education, full-stack training, and key milestones across my
                software engineering journey.
              </p>

              <div className="space-y-4 pt-3">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setShowModal(true)}
                  className="gap-2 rounded-sm px-5 text-white"
                >
                  <DownloadCloud className="h-4 w-4" aria-hidden="true" />
                  <span>Download Resume</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-75"
                    aria-hidden="true"
                  />
                </Button>
              </div>

              <div className="hidden pt-6 lg:flex">
                <BuddySeat id="milestones" spotSize={76} />
              </div>
            </div>

            {/* Right Column — Ultra-Fine Hairline Divider List */}
            <div className="lg:col-span-7 lg:pl-12">
              <div className="relative">
                {/* Top Sub-Pixel Hairline Divider */}
                <div className="h-px w-full origin-top scale-y-50 bg-[var(--border-light)]/60" />

                {awards.map((award, index) => {
                  const accent =
                    GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length];

                  return (
                    <motion.div
                      key={award.id}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.3, delay: index * 0.04 }}
                      className="relative"
                    >
                      <div className="flex items-center justify-between gap-4 py-3.5 sm:gap-6 sm:py-4">
                        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                          {/* Index badge with subtle Google tint */}
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-secondary)]/70 font-mono text-xs font-medium text-[var(--text-secondary)]"
                            style={{
                              boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${accent} 30%, transparent)`,
                            }}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <div className="min-w-0">
                            <h3 className="truncate text-xs font-medium text-[var(--text-main)] sm:text-sm">
                              {award.title}
                            </h3>
                            <p className="truncate font-mono text-[11px] text-[var(--text-secondary)] sm:text-xs">
                              {award.institution}
                            </p>
                          </div>
                        </div>

                        {/* Year pill with matching Google dot */}
                        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-main)] sm:text-xs">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                          {award.year}
                        </span>
                      </div>

                      {/* Bottom Sub-Pixel Hairline Divider */}
                      <div className="h-px w-full origin-bottom scale-y-50 bg-[var(--border-light)]/60" />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Download Confirmation Modal (portaled so no section stacking context traps it beneath Buddy) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {showModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
                onClick={() => setShowModal(false)}
                className="fixed inset-0 z-[9995] flex items-center justify-center bg-black/10 p-4 backdrop-blur-[3px]"
              >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md"
            >
              <Card className="relative overflow-hidden rounded-sm bg-[var(--bg-main)] p-6 text-center shadow-2xl sm:p-8">
                {/* 4-color solid top border (no gradient) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 grid h-[3px] grid-cols-4"
                >
                  <span className="bg-[var(--google-blue)]" />
                  <span className="bg-[var(--google-red)]" />
                  <span className="bg-[var(--google-yellow)]" />
                  <span className="bg-[var(--google-green)]" />
                </div>

                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--google-blue)]/10 text-[var(--google-blue)]">
                  <DownloadCloud className="h-5 w-5" />
                </div>

                <h3 className="font-instrument-serif text-2xl text-[var(--text-main)]">
                  Download Resume?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  Get a PDF copy of Joydeep Paul&apos;s resume to explore his
                  experience, technical stack, and key projects.
                </p>

                <div className="mt-6 flex items-center justify-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowModal(false)}
                    className="rounded-sm px-4"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={confirmDownload}
                    className="gap-1.5 rounded-sm px-4 text-white"
                  >
                    <DownloadCloud className="h-3.5 w-3.5" />
                    <span>Confirm Download</span>
                  </Button>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </>
  );
};

export default MilestonesAndResume;
