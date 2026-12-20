"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

const GOOGLE_ACCENTS = [
  "var(--google-blue)",
  "var(--google-red)",
  "var(--google-yellow)",
  "var(--google-green)",
  "var(--google-purple)",
];

interface DataFlowCardsProps {
  dataFlow: string[];
  title?: string;
}

export function DataFlowCards({
  dataFlow,
  title = "Data Flow",
}: DataFlowCardsProps) {
  return (
    <div className="w-full">
      {/* Mobile: 1 column | Laptop/Desktop: exactly 3 equal-width cards per row */}
      <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-5">
        {dataFlow.map((step, idx) => {
          const accent = GOOGLE_ACCENTS[idx % GOOGLE_ACCENTS.length];
          const isLast = idx === dataFlow.length - 1;
          const isEndOfRow = (idx + 1) % 3 === 0;

          return (
            <div key={`${step}-${idx}`} className="relative flex h-full">
              <div
                className="
                  group
                  relative
                  flex
                  h-full
                  w-full
                  items-center
                  gap-3.5
                  rounded-sm
                  border
                  border-[var(--border-light)]/40
                  bg-[var(--bg-card)]/50
                  px-4
                  py-6
                  text-left
                  transition-colors
                  duration-300
                  hover:border-[var(--border-strong)]/50
                  dark:border-white/[0.06]
                  dark:bg-[var(--bg-secondary)]/70
                  dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]
                "
                style={{
                  boxShadow: "var(--shadow-input)",
                }}
              >
                {/* Accent index badge */}
                <span
                  className="
                    flex
                    h-6
                    w-6
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    border
                    font-mono
                    text-[10px]
                    font-semibold
                  "
                  style={{
                    color: accent,
                    borderColor: `color-mix(in srgb, ${accent} 35%, transparent)`,
                    backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)`,
                  }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <span className="text-xs sm:text-sm font-medium leading-snug text-[var(--text-main)]">
                  {step}
                </span>
              </div>

              {/* Arrow: down on mobile, right between cards on laptop (hidden at end of row) */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  className={`
                    pointer-events-none
                    absolute
                    left-1/2
                    -bottom-[22px]
                    -translate-x-1/2
                    flex
                    items-center
                    justify-center
                    lg:left-auto
                    lg:bottom-auto
                    lg:-right-6
                    lg:top-1/2
                    lg:translate-x-0
                    lg:-translate-y-1/2
                    ${isEndOfRow ? "lg:hidden" : ""}
                  `}
                >
                  <ArrowRight className="h-4 w-4 rotate-90 text-[var(--text-secondary)]/55 lg:rotate-0" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
