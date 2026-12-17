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
import { Card } from "@/components/ui";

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

      gsap.set(".step-card", {
        opacity: 0,
        y: 14,
      });

      gsap.to(".step-card", {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: containerRef },
  );

  return (
    <section
      ref={containerRef}
      className="w-full overflow-hidden py-12 transition-colors duration-300 sm:py-16 md:py-20"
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
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.id}
                    className="step-card h-full transform-gpu will-change-[opacity,transform]"
                  >
                    <Card className="group relative flex h-full flex-col justify-between overflow-hidden rounded-sm p-4 transition-all duration-300 hover:border-[var(--accent-primary)]/40 sm:p-5">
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
                          style={{ color: step.colorStart }}
                        >
                          <Icon className="text-base" aria-hidden="true" />
                        </div>

                        <span className="font-mono text-[10px] tracking-wider text-[var(--text-secondary)]/60 transition-colors group-hover:text-[var(--accent-primary)]">
                          {step.id}
                        </span>
                      </div>

                      {/* Middle Row: Title + Description */}
                      <div className="mt-5 space-y-1.5">
                        <h3 className="text-sm font-semibold text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-primary)]">
                          {step.title}
                        </h3>
                        <p className="text-[11px] leading-relaxed text-[var(--text-secondary)] sm:text-xs">
                          {step.description}
                        </p>
                      </div>

                      {/* Bottom Row: Step Label + Subtle Telemetry Cue */}
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-light)]/50 pt-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: step.colorEnd }}
                          />
                          <span className="rounded-sm text-[10px] text-[var(--text-secondary)]">
                            Step {step.id}
                          </span>
                        </div>

                        <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--text-secondary)]/50 transition-colors group-hover:text-[var(--text-main)]">
                          FLOW
                        </span>
                      </div>
                    </Card>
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
                maintain, and well-documented so any team can run it smoothly
                and I share what I learn to help improve the main product.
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
