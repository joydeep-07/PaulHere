"use client";

import React, { useMemo, useState } from "react";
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

const ROW_HEIGHT = 44;
const ROW_GAP = 4; // matches gap-1
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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


export default function StarterPrompts({
  contextMode,
  onSelectPrompt,
  disabled = false,
}: StarterPromptsProps) {
  const prompts = STARTER_PROMPTS_BY_MODE[contextMode];
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeIndex = useMemo(() => {
    if (disabled || hoveredIndex === null) return null;
    return hoveredIndex >= 0 && hoveredIndex < prompts.length
      ? hoveredIndex
      : null;
  }, [disabled, hoveredIndex, prompts.length]);

  const indicatorY =
    activeIndex !== null ? activeIndex * (ROW_HEIGHT + ROW_GAP) : 0;

  return (
    <div className="mx-auto mb-3.5 w-full max-w-2xl px-2 sm:mb-4 sm:px-3">
      <div
        className="relative flex flex-col gap-1"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {/* Single non-magnetic gliding highlight (no layoutId stretch/snap) */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            y: indicatorY,
            opacity: activeIndex !== null ? 1 : 0,
          }}
          transition={{
            y: { duration: 0.24, ease: SMOOTH_EASE },
            opacity: { duration: 0.14, ease: "easeOut" },
          }}
          style={{ height: ROW_HEIGHT }}
          className="pointer-events-none absolute inset-x-0 top-0 rounded-sm bg-[var(--bg-hover)] will-change-transform"
        />

        {prompts.map((item, index) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onMouseEnter={() => setHoveredIndex(index)}
            onFocus={() => setHoveredIndex(index)}
            onBlur={() => setHoveredIndex(null)}
            onClick={() => onSelectPrompt(item.prompt)}
            className="group relative z-10 flex h-[44px] w-full cursor-pointer items-center gap-3.5 rounded-sm px-3 text-left transition-transform duration-150 ease-out active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center">
              <PromptIcon icon={item.icon} />
            </span>
            <span className="truncate text-[14.5px] font-normal tracking-[-0.005em] text-[var(--text-primary)] opacity-90 transition-opacity duration-150 group-hover:opacity-100 sm:text-[15px]">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
