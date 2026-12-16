"use client";

import React, { useState } from "react";
import { DownloadCloud, X, ArrowUpRight, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { awards } from "@/data/awards";
import { Card, Button } from "@/components/ui";

const MilestonesAndResume: React.FC = () => {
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
      <section className="w-full bg-[var(--bg-main)] py-16 sm:py-20 transition-colors duration-300">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 md:px-12">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-20">
            {/* Left Column */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)]">
                  Qualifications
                </span>
                <span className="h-px w-12 scale-y-50 bg-[var(--google-yellow)]/80" />
              </div>

              <h2 className="font-instrument-serif text-4xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-5xl">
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

              <div className="pt-3">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setShowModal(true)}
                  className="group gap-2 rounded-sm text-white transition-all"
                >
                  <DownloadCloud
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span>Download Resume</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </div>

            {/* Right Column — Ultra-Fine Hairline Divider List */}
            <div className="lg:col-span-7 lg:pl-12">
              <div className="relative">
                {/* Top Sub-Pixel Hairline Divider */}
                <div className="h-px w-full origin-top scale-y-50 bg-[var(--border-light)]/60" />

                {awards.map((award, index) => (
                  <motion.div
                    key={award.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    className="relative"
                  >
                    <div className="group flex items-center justify-between gap-4 py-3.5 sm:gap-6 sm:py-4 transition-colors duration-300">
                      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                        {/* Fine-bordered rounded-sm index counter */}
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-light)]/50 bg-[var(--bg-main)] font-mono text-xs font-medium text-[var(--text-secondary)] transition-colors duration-300 group-hover:border-[var(--google-yellow)]/50 group-hover:text-[var(--text-main)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          <h3 className="truncate text-xs font-medium text-[var(--text-main)] transition-colors duration-300 group-hover:text-[var(--accent-primary)] sm:text-sm">
                            {award.title}
                          </h3>
                          <p className="truncate font-mono text-[11px] text-[var(--text-secondary)] sm:text-xs">
                            {award.institution}
                          </p>
                        </div>
                      </div>

                      {/* Fine-bordered year tag */}
                      <span className="shrink-0 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-main)] transition-colors duration-300 group-hover:border-[var(--accent-primary)]/40 group-hover:text-[var(--accent-primary)] sm:text-xs">
                        {award.year}
                      </span>
                    </div>

                    {/* Bottom Sub-Pixel Hairline Divider */}
                    <div className="h-px w-full origin-bottom scale-y-50 bg-[var(--border-light)]/60" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Download Confirmation Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md"
            >
              <Card className="relative rounded-sm border border-[var(--border-light)]/50 p-6 text-center shadow-2xl sm:p-8">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Close modal"
                  className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border-light)]/50 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-[var(--border-light)]/50 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
                  <FileText className="h-5 w-5" />
                </div>

                <h3 className="font-instrument-serif text-2xl text-[var(--text-main)]">
                  Download Resume?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  Download a PDF copy of Joydeep Paul&apos;s resume.
                </p>

                <div className="mt-3 inline-flex items-center gap-2 rounded-sm border border-[var(--border-light)]/50 bg-[var(--bg-main)]/70 px-3 py-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>Joydeep_Paul_Resume.pdf</span>
                </div>

                <div className="mt-6 flex items-center justify-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowModal(false)}
                    className="rounded-sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={confirmDownload}
                    className="gap-1.5 rounded-sm text-white"
                  >
                    <DownloadCloud className="h-3.5 w-3.5" />
                    <span>Confirm Download</span>
                  </Button>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MilestonesAndResume;
