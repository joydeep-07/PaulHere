"use client";

import React, { useRef, useState } from "react";
import { faqData } from "@/data/faq";
import { IoChevronUp } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SECTION_HEADING_CLASSES } from "@/components/ui";

gsap.registerPlugin(ScrollTrigger);

const ContactFaq: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  useGSAP(
    () => {
      gsap.config({ force3D: true });

      gsap.set(".faq-label-wrapper", { y: 20, opacity: 0 });
      gsap.set(".faq-accent-line", {
        scaleX: 0,
        transformOrigin: "left center",
      });
      gsap.set(".slide-faq-left", {
        x: -24,
        opacity: 0,
      });

      gsap.set(".faq-item-reveal", {
        y: 20,
        opacity: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 98%",
          toggleActions: "play none none none",
        },
        defaults: { ease: "expo.out" },
      });

      tl.to(".faq-label-wrapper", {
        y: 0,
        opacity: 1,
        duration: 0.5,
        clearProps: "transform,opacity",
      })
        .to(
          ".faq-accent-line",
          {
            scaleX: 1,
            duration: 0.6,
            ease: "power2.out",
          },
          "-=0.35",
        )
        .to(
          ".slide-faq-left",
          {
            x: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.4",
        )
        .to(
          ".faq-item-reveal",
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          "-=0.5",
        );
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      className="w-full bg-[var(--bg-main)] py-12 transition-colors duration-300 sm:py-16 md:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-8xl px-4 md:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* LEFT */}
          <div className="lg:col-span-4">
            <div>
              {/* LABEL */}
              <div className="faq-label-wrapper flex items-center gap-3 transform-gpu will-change-[transform,opacity]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)] sm:text-xs">
                  Questions
                </span>

                <span className="faq-accent-line h-px w-10 bg-[var(--accent-primary)] sm:w-12 transform-gpu will-change-transform" />
              </div>

              {/* HEADING */}
              <div className="overflow-hidden mt-5">
                <h2
                  className={`slide-faq-left ${SECTION_HEADING_CLASSES} transform-gpu will-change-[transform,opacity]`}
                >
                  Frequently{" "}
                  <span className="text-[var(--accent-primary)]">
                    Asked Questions
                  </span>
                </h2>
              </div>

              {/* DESCRIPTION */}
              <div className="overflow-hidden mt-5">
                <p className="slide-faq-left max-w-md text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm transform-gpu will-change-[transform,opacity]">
                  Find answers to common questions about my development process,
                  services, technologies, and project collaboration.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-8">
            <div className="border-t border-[var(--border-light)]">
              {faqData.map((item, index) => {
                const isOpen = openIndex === index;

                return (
                  <div
                    key={index}
                    className="faq-item-reveal border-b border-[var(--border-light)] transform-gpu will-change-[transform,opacity]"
                  >
                    {/* QUESTION */}
                    <button
                      type="button"
                      onClick={() => toggleFaq(index)}
                      aria-expanded={isOpen}
                      className="group flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left sm:py-6"
                    >
                      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                        {/* NUMBER */}
                        <span
                          className={`shrink-0 text-[10px] font-medium tracking-[0.15em] transition-colors duration-300 sm:text-xs ${
                            isOpen
                              ? "text-[var(--accent-primary)]"
                              : "text-[var(--text-secondary)]/50"
                          }`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        {/* QUESTION */}
                        <h3
                          className={`text-sm transition-colors duration-300 sm:text-sm ${
                            isOpen
                              ? "text-[var(--accent-primary)]"
                              : "text-[var(--text-main)] group-hover:text-[var(--accent-primary)]"
                          }`}
                        >
                          {item.question}
                        </h3>
                      </div>

                      {/* ICON */}
                      <motion.span
                        animate={{ rotate: isOpen ? 0 : 180 }}
                        transition={{
                          duration: 0.3,
                          ease: "easeInOut",
                        }}
                        className={`flex h-7 w-7 shrink-0 items-center justify-center transition-colors duration-300 ${
                          isOpen
                            ? "text-[var(--accent-primary)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        <IoChevronUp className="text-xs" aria-hidden="true" />
                      </motion.span>
                    </button>

                    {/* ANSWER */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{
                            height: 0,
                            opacity: 0,
                          }}
                          animate={{
                            height: "auto",
                            opacity: 1,
                          }}
                          exit={{
                            height: 0,
                            opacity: 0,
                          }}
                          transition={{
                            duration: 0.35,
                            ease: [0.4, 0, 0.2, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pl-9 pr-10 sm:pl-10 sm:pr-14">
                            <p className="text-justify text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                              {item.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactFaq;
