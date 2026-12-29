"use client";

import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSun, FiMoon } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleTheme } from "@/store/themeSlice";
import { switchThemeWithSync } from "@/store/StoreProvider";
import { emitBuddyCue } from "@/components/buddy/buddyCueBus";
import {
  THEME_DARK_QUIPS,
  THEME_LIGHT_QUIPS,
} from "@/components/buddy/buddyConfig";

const subscribeNoop = () => () => {};
let darkQuipIndex = 0;
let lightQuipIndex = 0;

const ICON_SPIN = {
  duration: 0.45,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function ThemeToggle({
  className = "",
}: {
  className?: string;
}) {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);

  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center border border-[var(--border-light)] bg-[var(--bg-secondary)]/80 text-[var(--text-main)] ${className}`.trim()}
      >
        <FiMoon aria-hidden="true" className="w-4 h-4 opacity-70" />
      </button>
    );
  }

  const isDark = mode === "dark";

  const handleToggleTheme = () => {
    const switchingToDark = !isDark;
    switchThemeWithSync(() => dispatch(toggleTheme()));

    const pool = switchingToDark ? THEME_DARK_QUIPS : THEME_LIGHT_QUIPS;
    const idx = switchingToDark ? darkQuipIndex++ : lightQuipIndex++;
    const quip = pool[idx % pool.length];
    if (quip) {
      emitBuddyCue({
        type: "react",
        line: quip.line,
        expression: quip.expression,
        hop: quip.hop ?? true,
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`relative h-9 w-9 shrink-0 rounded-full flex items-center justify-center cursor-pointer text-[var(--text-main)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-light)] ${className}`.trim()}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={isDark ? "sun" : "moon"}
          initial={{ rotate: -180, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 180, opacity: 0 }}
          transition={ICON_SPIN}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {isDark ? (
            <FiSun aria-hidden="true" className="w-[18px] h-[18px]" />
          ) : (
            <FiMoon aria-hidden="true" className="w-[18px] h-[18px]" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
