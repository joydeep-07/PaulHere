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

const capabilityChips = [
  { label: "Discovery", color: "var(--google-blue)" },
  { label: "Prototyping", color: "var(--google-yellow)" },
  { label: "Integration", color: "var(--google-green)" },
  { label: "Observability", color: "var(--google-red)" },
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
          <div className="inline-flex items-center gap-2">
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-blue)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-red)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
              How I Work
            </span>
          </div>

          <div className="py-1">
            <h2 className="font-instrument-serif mt-4 text-4xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-5xl md:text-6xl">
              How I Build &amp; Ship{" "}
              <span className="text-[var(--google-blue)]">
                Practical Solutions
              </span>
            </h2>
          </div>

          <div className="py-1">
            <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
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
                    <Card className="group relative flex h-full flex-col justify-between overflow-hidden rounded-sm border-transparent bg-[var(--bg-secondary)]/55 p-4 transition-all duration-300 sm:p-5">
                      {/* Soft Google-tinted ambient corner glow on hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25"
                        style={{
                          background: `radial-gradient(circle, ${step.colorStart}, transparent 70%)`,
                        }}
                      />

                      {/* Expanding Top Accent Line */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 h-[2px] w-0 transition-all duration-300 ease-out group-hover:w-full"
                        style={{
                          background: `linear-gradient(90deg, ${step.colorStart}, ${step.colorEnd})`,
                        }}
                      />

                      {/* L-Shaped Corner Borders */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 rounded-tl-sm border-t-2 border-l-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                        style={{ borderColor: step.colorStart }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 rounded-tr-sm border-t-2 border-r-2 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5"
                        style={{ borderColor: step.colorEnd }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-sm border-b-2 border-l-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                        style={{ borderColor: step.colorStart }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-sm border-b-2 border-r-2 opacity-60 transition-all duration-300 group-hover:h-3.5 group-hover:w-3.5 group-hover:opacity-100"
                        style={{ borderColor: step.colorEnd }}
                      />

                      {/* Top Row: Icon + Index */}
                      <div className="relative z-10 flex items-start justify-between gap-2">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-sm bg-[var(--bg-main)]/85 transition-transform duration-300 group-hover:scale-105"
                          style={{
                            color: step.colorStart,
                            boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${step.colorStart} 25%, transparent)`,
                          }}
                        >
                          <Icon className="text-base" aria-hidden="true" />
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-main)]/75 px-2 py-0.5 font-mono text-[10px] tracking-wider text-[var(--text-secondary)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: step.colorStart }}
                          />
                          {step.id}
                        </span>
                      </div>

                      {/* Middle Row: Title + Description */}
                      <div className="relative z-10 mt-5 space-y-1.5">
                        <h3 className="text-sm font-semibold text-[var(--text-main)] transition-colors">
                          {step.title}
                        </h3>
                        <p className="text-[11px] leading-relaxed text-[var(--text-secondary)] sm:text-xs">
                          {step.description}
                        </p>
                      </div>

                      {/* Bottom Row: Step Label + Subtle Telemetry Cue */}
                      <div className="relative z-10 mt-4 flex items-center justify-between gap-2 pt-2.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: step.colorEnd }}
                          />
                          <span className="rounded-sm text-[10px] text-[var(--text-secondary)]">
                            Step {step.id}
                          </span>
                        </div>

                        <span
                          className="font-mono text-[9px] uppercase tracking-widest transition-transform duration-300 group-hover:translate-x-0.5"
                          style={{ color: step.colorStart }}
                        >
                          FLOW →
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
            <div className="inline-flex items-center gap-2 ">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-yellow)]" />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-secondary)] sm:text-xs">
                My Approach
              </span>
            </div>

            <div className="py-1">
              <h3 className="font-instrument-serif mt-4 text-3xl leading-tight tracking-[0.02em] text-[var(--text-main)] sm:text-4xl">
                Close to the user,
                <br />
                <span className="text-[var(--google-yellow)]">
                  built to last.
                </span>
              </h3>
            </div>

            <div className="py-1">
              <p className="mt-4 max-w-full text-justify text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                Good software starts by listening to the people who use it every
                day. Instead of guessing what is needed, I look at real data,
                spot broken workflows, and build quick demos to test ideas
                early.
              </p>
            </div>

            <div className="py-1">
              <p className="mt-4 max-w-full text-justify text-xs leading-[1.9] text-[var(--text-secondary)] sm:text-sm">
                Once the solution works, I make sure it is clean, easy to
                maintain, and well-documented so any team can run it smoothly
                and I share what I learn to help improve the main product.
              </p>
            </div>

            {/* META ITEMS */}
            <div className="mt-8 border-y border-[var(--border-light)]/50 uppercase">
              {metaItems.map((meta) => (
                <div
                  key={meta.label}
                  className="border-t border-[var(--border-light)]/40 py-1 first:border-t-0"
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

            {/* 4-color Google anchor bar */}
            <div className="mt-6 flex items-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-8 rounded-full bg-[var(--google-blue)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-green)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-yellow)]" />
              <span className="h-1.5 w-3 rounded-full bg-[var(--google-red)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DesignProcess;
