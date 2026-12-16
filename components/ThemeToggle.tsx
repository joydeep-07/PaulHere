"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSun, FiMoon } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleTheme } from "@/store/themeSlice";

const subscribeNoop = () => () => {};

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

  const handleToggleTheme = async (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();

    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const maxDistanceX = Math.max(x, window.innerWidth - x);
    const maxDistanceY = Math.max(y, window.innerHeight - y);
    const endRadius = Math.hypot(maxDistanceX, maxDistanceY) * 1.15;

    if (!document.startViewTransition) {
      dispatch(toggleTheme());
      return;
    }

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        dispatch(toggleTheme());
      });
    });

    try {
      await transition.ready;

      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 700,
          easing: "cubic-bezier(0.25, 1, 0.5, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    } catch {
      // Fallback on animation error
    }
  };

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

  return (
    <button
      type="button"
      onClick={handleToggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center cursor-pointer border border-[var(--border-light)] bg-[var(--bg-secondary)]/80 text-[var(--text-main)] hover:border-[var(--accent-primary)]/50 transition-colors outline-none ${className}`.trim()}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? "sun" : "moon"}
          initial={{ rotate: -180, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 180, scale: 0.6, opacity: 0 }}
          transition={{
            duration: 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex items-center justify-center"
        >
          {isDark ? (
            <FiSun
              aria-hidden="true"
              className="w-[18px] h-[18px] text-[var(--google-yellow)]"
            />
          ) : (
            <FiMoon
              aria-hidden="true"
              className="w-[18px] h-[18px] text-[var(--text-main)]"
            />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
