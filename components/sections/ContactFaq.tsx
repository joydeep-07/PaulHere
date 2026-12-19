"use client";

import React, { useRef, useState } from "react";
import { faqData } from "@/data/faq";
import { IoChevronUp } from "react-icons/io5";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SECTION_HEADING_CLASSES } from "@/components/ui";

gsap.registerPlugin(ScrollTrigger);

const GOOGLE_PARTNERS = [
  "var(--google-blue)",
  "var(--google-green)",
  "var(--google-yellow)",
  "var(--google-red)",
] as const;

const ContactFaq: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  useGSAP(
    () => {
      gsap.config({ force3D: true });

      gsap.set(".faq-label-wrapper", { y: 16, opacity: 0 });
      gsap.set(".faq-accent-line", {
        scaleX: 0,
        transformOrigin: "left center",
      });
      gsap.set(".slide-faq-left", {
        x: -20,
        opacity: 0,
      });
      gsap.set(".faq-item-reveal", {
        y: 16,
        opacity: 0,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 88%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      });

      tl.to(".faq-label-wrapper", {
        y: 0,
        opacity: 1,
        duration: 0.65,
        clearProps: "transform,opacity,willChange",
      })
        .to(
          ".faq-accent-line",
          {
            scaleX: 1,
            duration: 0.7,
            ease: "expo.out",
            clearProps: "willChange",
          },
          "-=0.45",
        )
        .to(
          ".slide-faq-left",
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "transform,opacity,willChange",
          },
          "-=0.5",
        )
        .to(
          ".faq-item-reveal",
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.05,
            clearProps: "transform,opacity,willChange",
          },
          "-=0.6",
        );
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      className="w-full overflow-hidden py-12 transition-colors duration-300 sm:py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 md:px-0">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* LEFT */}
          <div className="lg:col-span-4">
            <div>
              {/* LABEL */}
              <div className="faq-label-wrapper flex transform-gpu items-center gap-2.5 will-change-[transform,opacity]">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-blue)]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-red)]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
                </span>

                <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
                  Questions
                </span>

                <span className="faq-accent-line h-px w-8 origin-left transform-gpu bg-[var(--google-blue)] will-change-transform" />
              </div>

              {/* HEADING */}
              <div className="mt-5 overflow-hidden">
                <h2
                  className={`slide-faq-left ${SECTION_HEADING_CLASSES} transform-gpu will-change-[transform,opacity]`}
                >
                  Frequently{" "}
                  <span className="text-[var(--google-blue)]">
                    Asked Questions
                  </span>
                </h2>
              </div>

              {/* DESCRIPTION */}
              <div className="mt-5 overflow-hidden">
                <p className="slide-faq-left max-w-md transform-gpu text-xs leading-[1.9] text-[var(--text-secondary)] will-change-[transform,opacity] sm:text-sm">
                  Find answers to common questions about my development process,
                  services, technologies, and project collaboration.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-8">
            <div className="border-t border-[var(--border-light)]/60">
              {faqData.map((item, index) => {
                const isOpen = openIndex === index;
                const accent = GOOGLE_PARTNERS[index % GOOGLE_PARTNERS.length];

                return (
                  <div
                    key={index}
                    className="faq-item-reveal relative transform-gpu border-b border-[var(--border-light)]/60 will-change-[transform,opacity]"
                  >
                    {/* SMOOTH LEFT ACCENT BAR */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2.5px] origin-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        backgroundColor: accent,
                        transform: isOpen ? "scaleY(1)" : "scaleY(0)",
                        opacity: isOpen ? 1 : 0,
                      }}
                    />

                    {/* QUESTION */}
                    <button
                      type="button"
                      onClick={() => toggleFaq(index)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-5 px-4 py-5 text-left sm:py-6"
                    >
                      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                        {/* NUMBER */}
                        <span
                          className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-medium tracking-[0.15em] transition-colors duration-300 sm:text-xs"
                          style={{
                            color: isOpen
                              ? accent
                              : "color-mix(in srgb, var(--text-secondary) 60%, transparent)",
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                            style={{
                              backgroundColor: accent,
                              transform: isOpen ? "scale(1.25)" : "scale(1)",
                            }}
                            aria-hidden="true"
                          />
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        {/* QUESTION TEXT */}
                        <h3
                          className="text-sm transition-colors duration-300"
                          style={{
                            color: isOpen ? accent : "var(--text-main)",
                          }}
                        >
                          {item.question}
                        </h3>
                      </div>

                      {/* ICON */}
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          color: isOpen ? accent : "var(--text-secondary)",
                          transform: isOpen ? "rotate(0deg)" : "rotate(180deg)",
                        }}
                      >
                        <IoChevronUp className="text-xs" aria-hidden="true" />
                      </span>
                    </button>

                    {/* SMOOTH CSS GRID ACCORDION */}
                    <div
                      className="grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        gridTemplateRows: isOpen ? "1fr" : "0fr",
                        opacity: isOpen ? 1 : 0,
                      }}
                    >
                      <div className="overflow-hidden">
                        <div
                          className="pb-6 pr-10 pl-9 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pr-14 sm:pl-10"
                          style={{
                            transform: isOpen
                              ? "translateY(0)"
                              : "translateY(-6px)",
                          }}
                        >
                          <p className="text-justify text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    </div>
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
