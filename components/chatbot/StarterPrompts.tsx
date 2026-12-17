"use client";

import React from "react";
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

  return (
    <motion.div
      key={contextMode}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mx-auto mb-3.5 w-full max-w-2xl px-2 sm:mb-4 sm:px-3"
    >
      <div className="flex flex-col gap-1">
        {prompts.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectPrompt(item.prompt)}
            className="group flex min-h-[44px] w-full cursor-pointer items-center gap-3.5 rounded-2xl px-3 py-2 text-left transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center transition-transform duration-150 group-hover:scale-105">
              <PromptIcon icon={item.icon} />
            </span>
            <span className="text-[14.5px] font-normal tracking-[-0.005em] text-[var(--text-primary)] opacity-90 transition-opacity group-hover:opacity-100 sm:text-[15px]">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
