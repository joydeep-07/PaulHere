"use client";

import { useRef, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSun, FiMoon } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleTheme } from "@/store/themeSlice";

const subscribeNoop = () => () => {};

const ICON_SPRING = {
  type: "spring" as const,
  stiffness: 520,
  damping: 32,
  mass: 0.7,
};

export default function ThemeToggle({
  className = "",
}: {
  className?: string;
}) {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);
  const isTransitioningRef = useRef(false);

  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const handleToggleTheme = async (e: MouseEvent<HTMLButtonElement>) => {
    if (isTransitioningRef.current) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const maxDistanceX = Math.max(x, window.innerWidth - x);
    const maxDistanceY = Math.max(y, window.innerHeight - y);
    const endRadius = Math.hypot(maxDistanceX, maxDistanceY) * 1.05;

    if (!document.startViewTransition || prefersReducedMotion) {
      dispatch(toggleTheme());
      return;
    }

    isTransitioningRef.current = true;

    try {
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          dispatch(toggleTheme());
        });
      });

      await transition.ready;

      const animation = document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 540,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          pseudoElement: "::view-transition-new(root)",
          fill: "both",
        },
      );

      await Promise.allSettled([transition.finished, animation.finished]);
    } catch {
      // Fallback if view transition is aborted or unsupported
    } finally {
      isTransitioningRef.current = false;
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
    <motion.button
      type="button"
      onClick={handleToggleTheme}
      whileTap={{ scale: 0.88 }}
      transition={{ type: "spring", stiffness: 600, damping: 28 }}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`relative h-9 w-9 shrink-0 rounded-full flex items-center justify-center cursor-pointer text-[var(--text-main)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-light)] will-change-transform ${className}`.trim()}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={isDark ? "sun" : "moon"}
          initial={{ rotate: -90, scale: 0.35, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.35, opacity: 0 }}
          transition={ICON_SPRING}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {isDark ? (
            <FiSun aria-hidden="true" className="w-[18px] h-[18px]" />
          ) : (
            <FiMoon aria-hidden="true" className="w-[18px] h-[18px]" />
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
