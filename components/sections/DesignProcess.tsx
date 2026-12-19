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
import AccentHeader from "../ui/AccentHeader";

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
          <AccentHeader
            text="How I Work"
            blueWidth="4px"
            greenWidth="4px"
            yellowWidth="4px"
            redWidth="4px"
          />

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
          {/* LEFT — GOOGLE UI STYLE PROCESS CARDS */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === steps.length - 1;

                return (
                  <div
                    key={step.id}
                    className={`step-card h-full transform-gpu will-change-[opacity,transform] ${
                      isLast ? "sm:col-span-2" : ""
                    }`}
                  >
                    <Card className="relative flex h-full flex-col overflow-hidden rounded-sm border border-[var(--border-subtle)]/40 bg-[var(--bg-secondary)]/40 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6">
                      {/* Top Row: Tonal Circular Icon + Step Pill */}
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${step.colorStart} 14%, transparent)`,
                            color: step.colorStart,
                          }}
                        >
                          <Icon className="text-[17px]" aria-hidden="true" />
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-light)]/60 bg-[var(--bg-main)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: step.colorEnd }}
                          />
                          Step {step.id}
                        </span>
                      </div>

                      {/* Middle Row: Title + Description */}
                      <div className="mt-6 space-y-2">
                        <h3 className="text-[16px] font-medium leading-snug tracking-[-0.01em] text-[var(--text-main)]">
                          {step.title}
                        </h3>
                        <p className="text-[13px] leading-[1.6] text-[var(--text-secondary)]">
                          {step.description}
                        </p>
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
            <div className="mt-8 border-y border-[var(--border-subtle)]/50 uppercase">
              {metaItems.map((meta) => (
                <div
                  key={meta.label}
                  className="border-t border-[var(--border-subtle)]/50 py-1 first:border-t-0"
                >
                  <div className="flex items-center justify-between gap-4 py-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                      {meta.label}
                    </span>

                    <span className="text-right text-[10px] font-medium text-[var(--text-main)]">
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
