"use client";

import React from "react";
import { motion } from "framer-motion";
import { PORTFOLIO_PROFILE } from "@/data/portfolioChatbot";
import SparkleIcon from "./SparkleIcon";

/**
 * Centered hero greeting shown when no messages exist in the active chat.
 */
export default function EmptyHeroState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-1 flex-col items-center justify-center px-5 text-center select-none"
    >
      <img src="./ai.png" className="max-h-18" loading="lazy" alt="" />
      <h1 className="max-w-md text-[26px] font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-[32px]">
        Let's start a conversation.
      </h1>
      <p className="mt-2 hidden max-w-sm text-sm text-[var(--text-muted)] sm:block">
        {PORTFOLIO_PROFILE.subtitle}
      </p>
    </motion.div>
  );
}
