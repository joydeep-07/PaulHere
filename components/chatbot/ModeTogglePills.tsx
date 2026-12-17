"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CONTEXT_MODE_OPTIONS,
  type ContextModeId,
} from "@/data/portfolioChatbot";

interface ModeTogglePillsProps {
  value: ContextModeId;
  onChange: (mode: ContextModeId) => void;
}

/**
 * Compact `Chat` / `Resume` / `Projects` toggle pill group positioned directly
 * above the floating input capsule on the empty chat screen.
 */
export default function ModeTogglePills({
  value,
  onChange,
}: ModeTogglePillsProps) {
  return (
    <div className="mb-2.5 flex justify-center px-3 sm:mb-3">
      <div
        role="tablist"
        aria-label="Conversation mode"
        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/55 p-1 backdrop-blur-md"
      >
        {CONTEXT_MODE_OPTIONS.map((option) => {
          const isActive = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(option.id)}
              className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200 sm:px-4 sm:text-[13px] ${
                isActive
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="portfolio-context-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill-active)] shadow-xs"
                />
              )}
              <span className="relative z-10">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
