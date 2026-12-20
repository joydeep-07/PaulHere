"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Layers, Mail, Sparkles } from "lucide-react";
import {
  STARTER_PROMPTS_BY_MODE,
  type ContextModeId,
  type StarterPromptConfig,
} from "@/data/portfolioChatbot";

interface StarterPromptsProps {
  contextMode: ContextModeId;
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
}

function PromptIcon({ icon }: { icon: StarterPromptConfig["icon"] }) {
  const iconProps = {
    size: 17,
    strokeWidth: 1.65,
    className: "shrink-0 text-[var(--icon-primary)] opacity-85",
  };
  switch (icon) {
    case "projects":
      return <Layers {...iconProps} />;
    case "skills":
      return <Briefcase {...iconProps} />;
    case "collaboration":
      return <Mail {...iconProps} />;
    case "architecture":
      return <Sparkles {...iconProps} />;
  }
}

/**
 * Borderless vertical stack of quick-prompt rows positioned above the mode switcher,
 * adapting to the active empty-screen mode (`Chat`, `Resume`, `Projects`).
 */
export default function StarterPrompts({
  contextMode,
  onSelectPrompt,
  disabled = false,
}: StarterPromptsProps) {
  const prompts = STARTER_PROMPTS_BY_MODE[contextMode];
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="mx-auto mb-3.5 w-full max-w-2xl px-2 sm:mb-4 sm:px-3">
      <div
        className="flex flex-col gap-1"
        onMouseLeave={() => setHoveredId(null)}
      >
        {prompts.map((item) => {
          const isHovered = hoveredId === item.id && !disabled;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onMouseEnter={() => setHoveredId(item.id)}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => onSelectPrompt(item.prompt)}
              className="group relative flex min-h-[44px] w-full cursor-pointer items-center gap-3.5 rounded-sm px-3 py-2 text-left active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isHovered && (
                <motion.span
                  layoutId="starter-prompt-bg-hover"
                  initial={false}
                  transition={{
                    duration: 0.18,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-sm bg-[var(--bg-hover)] will-change-transform"
                />
              )}

              <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center">
                <PromptIcon icon={item.icon} />
              </span>
              <span className="relative z-10 text-[14.5px] font-normal tracking-[-0.005em] text-[var(--text-primary)] opacity-90 transition-opacity duration-150 group-hover:opacity-100 sm:text-[15px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
