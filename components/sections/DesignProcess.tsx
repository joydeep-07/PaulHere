"use client";

import React, { useRef } from "react";
import type { IconType } from "react-icons";
import {
  FaSearch,
  FaPenNib,
  FaPalette,
  FaProjectDiagram,
  FaHandshake,
} from "react-icons/fa";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

interface ProcessStep {
  id: string;
  icon: IconType;
  title: string;
  description: string;
  colorStart: string;
  colorEnd: string;
}

interface MetaItem {
  label: string;
  value: string;
}

const steps: ProcessStep[] = [
  {
    id: "01",
    icon: FaSearch,
    title: "Understand the Problem",
    description:
      "Talk directly with users, check their current tools and data, and find where things are slowing down.",
    colorStart: "var(--google-blue)",
    colorEnd: "var(--google-green)",
  },
  {
    id: "02",
    icon: FaPenNib,
    title: "Plan the Fix",
    description:
      "Map out how the new feature will connect with existing systems and plan the cleanest way to build it.",
    colorStart: "var(--google-red)",
    colorEnd: "var(--google-yellow)",
  },
  {
    id: "03",
    icon: FaPalette,
    title: "Build a Quick Demo",
    description:
      "Create a working prototype fast and test it with real users to make sure it actually solves their problem.",
    colorStart: "var(--google-yellow)",
    colorEnd: "var(--google-red)",
  },
  {
    id: "04",
    icon: FaProjectDiagram,
    title: "Launch & Connect",
    description:
      "Ship reliable code, connect APIs, and add simple guides and monitoring so nothing breaks quietly.",
    colorStart: "var(--google-green)",
    colorEnd: "var(--google-blue)",
  },
  {
    id: "05",
    icon: FaHandshake,
    title: "Support & Improve",
    description:
      "Help the team use the product smoothly and bring user feedback back to improve the core platform.",
    colorStart: "var(--google-blue)",
    colorEnd: "var(--google-yellow)",
  },
];

const metaItems: MetaItem[] = [
  { label: "Connections", value: "APIs / Databases / Existing Tools" },
  { label: "Stability", value: "Error Tracking / Simple Guides" },
  { label: "Testing", value: "Real User Feedback / Edge Cases" },
  { label: "Goal", value: "Fast Setup / Happy Users / Better Product" },
];

const DesignProcess: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.config({ force3D: true });

      gsap.set(".border-path", {
        strokeDasharray: "100%",
        strokeDashoffset: "100%",
      });

      gsap.set(".step-card", {
        opacity: 0,
      });

      const mainTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
        defaults: { ease: "power3.out" },
      });

      mainTl
        .to(".step-card", {
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
        })
        .to(
          ".border-path",
          {
            strokeDashoffset: "55%",
            duration: 1.3,
            ease: "power2.inOut",
            stagger: 0.08,
          },
          "-=0.45",
        );
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      className="w-full overflow-hidden bg-[var(--bg-main)] py-12 transition-colors duration-300 sm:py-16 md:py-20"
    >
      <div className="max-w-8xl mx-auto px-4 md:px-12">
        {/* MAIN HEADING */}
        <div className="mb-12 max-w-5xl sm:mb-14">
          <div className="flex items-center gap-3 py-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)] sm:text-xs">
              How I Work
            </span>

            <span className="h-px w-10 bg-[var(--accent-primary)] sm:w-12" />
          </div>

          <div className="py-1">
            <h2 className="font-instrument-serif mt-5 text-4xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-5xl md:text-6xl">
              How I Build &amp; Ship{" "}
              <span className="text-[var(--accent-primary)]">
                Practical Solutions
              </span>
            </h2>
          </div>

          <div className="py-1">
            <p className="mt-4 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              I work closely with users to understand their daily problems,
              build quick prototypes, and turn them into reliable tools that fit
              right into their workflow.
            </p>
          </div>
        </div>

        {/* CONTENT */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-20">
          {/* LEFT — PROCESS CARDS */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {steps.map((step) => {
                const Icon = step.icon;
                const gradId = `google-border-grad-${step.id}`;

                return (
                  <div
                    key={step.id}
                    className="step-card relative transform-gpu rounded-sm will-change-[opacity] sm:rounded-md"
                  >
                    {/* Original SVG Border Drawing Effect with 2 Google Colors per Card */}
                    <svg
                      className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient
                          id={gradId}
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="100%"
                        >
                          <stop offset="0%" stopColor={step.colorStart} />
                          <stop offset="100%" stopColor={step.colorEnd} />
                        </linearGradient>
                      </defs>

                      <rect
                        x="1"
                        y="1"
                        width="99.5%"
                        height="99.5%"
                        rx="4"
                        ry="4"
                        className="border-path"
                        stroke={`url(#${gradId})`}
                        strokeWidth="1.5"
                      />
                    </svg>

                    <div className="group relative z-0 h-full rounded-sm border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/40 p-3.5 transition-all duration-300 hover:border-[var(--accent-primary)]/40 sm:rounded-md sm:p-4">
                      {/* TOP */}
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[9px] font-medium tracking-[0.15em] sm:text-[10px]"
                          style={{ color: step.colorStart }}
                        >
                          {step.id.padStart(2, "0")}
                        </span>

                        <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-light)] text-[var(--text-secondary)] transition-all duration-300 group-hover:border-[var(--accent-primary)]/40 group-hover:text-[var(--accent-primary)] sm:h-7 sm:w-7">
                          <Icon
                            className="text-[10px] sm:text-xs"
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      {/* TITLE */}
                      <h3 className="font-instrument-serif mt-4 text-xl leading-tight tracking-[0.01em] text-[var(--text-main)] sm:mt-5 sm:text-2xl">
                        {step.title}
                      </h3>

                      {/* DESCRIPTION */}
                      <p className="mt-2 text-[10px] leading-[1.7] text-[var(--text-secondary)] sm:text-xs">
                        {step.description}
                      </p>

                      {/* STAGE */}
                      <div className="mt-4 flex items-center gap-1.5 sm:mt-5 sm:gap-2">
                        <span
                          className="h-px w-4 sm:w-6"
                          style={{ backgroundColor: step.colorEnd }}
                        />

                        <span className="text-[7px] uppercase tracking-[0.15em] text-[var(--text-secondary)]/60 sm:text-[9px]">
                          Step {step.id}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT — SUPPORTING CONTENT */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 py-1">
              <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)] sm:text-xs">
                My Approach
              </span>

              <span className="h-px w-10 bg-[var(--accent-primary)]" />
            </div>

            <div className="py-1">
              <h3 className="font-instrument-serif mt-5 text-3xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-4xl">
                Close to the user,
                <br />
                <span className="text-[var(--accent-primary)]">
                  built to last.
                </span>
              </h3>
            </div>

            <div className="py-1">
              <p className="mt-5 max-w-full text-justify text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                Good software starts by listening to the people who use it every
                day. Instead of guessing what is needed, I look at real data,
                spot broken workflows, and build quick demos to test ideas
                early.
              </p>
            </div>

            <div className="py-1">
              <p className="mt-5 max-w-full text-justify text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                Once the solution works, I make sure it is clean, easy to
                maintain, and well-documented so any team can run it
                smoothly—and I share what I learn to help improve the main
                product.
              </p>
            </div>

            {/* META ITEMS */}
            <div className="mt-8 border-y border-[var(--border-light)] uppercase">
              {metaItems.map((meta) => (
                <div
                  key={meta.label}
                  className="border-t border-[var(--border-light)] py-1 first:border-t-0"
                >
                  <div className="flex items-center justify-between gap-4 py-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                      {meta.label}
                    </span>

                    <span className="text-right text-xs font-medium text-[var(--text-main)]">
                      {meta.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DesignProcess;
