"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { faqData } from "@/data/faq";
import { Card, Badge } from "@/components/ui";

const ContactFaq: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="mt-20 space-y-8">
      <div className="space-y-3">
        <Badge variant="blue">FAQ</Badge>
        <h2 className="font-instrument-serif text-3xl sm:text-4xl text-[var(--text-main)]">
          Frequently Asked{" "}
          <span className="text-[var(--accent-primary)]">Questions</span>
        </h2>
        <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
          Common questions about development scope, timelines, technologies, and
          project collaboration.
        </p>
      </div>

      <Card className="divide-y divide-[var(--border-light)] overflow-hidden">
        {faqData.map((item, index) => {
          const isOpen = openIndex === index;

          return (
            <div key={item.question}>
              <button
                type="button"
                onClick={() => toggleFaq(index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left transition-colors hover:bg-[var(--bg-main)]/40 cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <span
                    className={`font-mono text-xs shrink-0 pt-0.5 sm:pt-0 transition-colors ${
                      isOpen
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--text-secondary)]/60"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`text-sm font-medium transition-colors ${
                      isOpen
                        ? "text-[var(--accent-primary)]"
                        : "text-[var(--text-main)]"
                    }`}
                  >
                    {item.question}
                  </span>
                </div>

                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="shrink-0 text-[var(--text-secondary)]"
                >
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pl-12 sm:px-6 sm:pb-6 sm:pl-14">
                      <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </Card>
    </section>
  );
};

export default ContactFaq;
