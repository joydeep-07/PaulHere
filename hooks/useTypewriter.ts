"use client";

import { useEffect, useRef, useState } from "react";

export const DEFAULT_TYPEWRITER_FEATHER = 8;

export interface UseTypewriterOptions {
  /** Total number of characters to reveal progressively. */
  totalChars: number;
  /** Unique key that resets progress when changed (defaults to `totalChars`). */
  resetKey?: string | number;
  /** When `true`, reveals characters progressively via `requestAnimationFrame`. When `false`, reveals all characters immediately. */
  animate: boolean;
  /** Optional override for typing speed in characters per second. Defaults to the chatbot's adaptive formula (`120`–`420` cps). */
  charsPerSecond?: number;
  /** Number of leading characters that softly fade from opacity `0` to `1` for smooth sub-character motion. */
  featherChars?: number;
  /** Fired whenever the revealed progress advances. */
  onProgress?: () => void;
  /** Fired once when all characters have fully faded in. */
  onComplete?: () => void;
}

/**
 * Shared progressive character-budget typewriter using a continuous
 * `requestAnimationFrame` float cursor (`dt` clamped to 64ms) so leading
 * characters can fade in smoothly without 2–3 character stepping.
 */
export function useTypewriter({
  totalChars,
  resetKey,
  animate,
  charsPerSecond,
  featherChars = DEFAULT_TYPEWRITER_FEATHER,
  onProgress,
  onComplete,
}: UseTypewriterOptions): number {
  const effectiveKey = resetKey ?? totalChars;
  const safeFeather = Math.max(0, featherChars);
  const targetProgress = totalChars + safeFeather;

  const [revealedState, setRevealedState] = useState<{
    key: string | number;
    animated: boolean;
    progress: number;
  }>(() => ({
    key: effectiveKey,
    animated: animate,
    progress: animate ? 0 : targetProgress,
  }));

  const completedCallbackRef = useRef(onComplete);
  const progressCallbackRef = useRef(onProgress);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    completedCallbackRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    progressCallbackRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    if (!animate) {
      hasCompletedRef.current = false;
      return;
    }

    hasCompletedRef.current = false;

    let rafId = 0;
    let lastTime = performance.now();
    let currentFloat = 0;

    // Adaptive typing speed: crisp & natural for short replies, smooth for long replies
    const speed =
      charsPerSecond ?? Math.min(420, Math.max(120, totalChars / 3.2));

    const tick = (now: number) => {
      if (totalChars === 0) {
        setRevealedState({ key: effectiveKey, animated: true, progress: 0 });
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          completedCallbackRef.current?.();
        }
        return;
      }

      const dt = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      currentFloat = Math.min(targetProgress, currentFloat + (dt / 1000) * speed);

      setRevealedState({
        key: effectiveKey,
        animated: true,
        progress: currentFloat,
      });
      progressCallbackRef.current?.();

      if (currentFloat >= targetProgress) {
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          completedCallbackRef.current?.();
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [effectiveKey, animate, totalChars, charsPerSecond, targetProgress]);

  if (!animate) {
    return targetProgress;
  }

  return revealedState.animated && revealedState.key === effectiveKey
    ? revealedState.progress
    : 0;
}

export interface TypewriterSegment {
  solid: string;
  fading: { char: string; opacity: number; index: number }[];
  hidden: string;
  visibleCount: number;
}

/**
 * Splits `text` into a solid prefix, a short feathered leading edge, and an
 * optional hidden tail using a shared continuous float cursor.
 */
export function sliceTextWithFeather(
  text: string,
  cursor: { remaining: number },
  featherChars = DEFAULT_TYPEWRITER_FEATHER,
): TypewriterSegment {
  const len = text.length;
  const remaining = cursor.remaining;

  if (remaining === Infinity) {
    return { solid: text, fading: [], hidden: "", visibleCount: len };
  }

  if (remaining <= 0) {
    return { solid: "", fading: [], hidden: text, visibleCount: 0 };
  }

  const safeFeather = Math.max(0, featherChars);
  const visibleCount = Math.min(len, Math.ceil(remaining));
  const solidEnd =
    safeFeather === 0
      ? visibleCount
      : Math.min(len, Math.max(0, Math.floor(remaining - safeFeather)));

  const solid = text.slice(0, solidEnd);
  const fading: { char: string; opacity: number; index: number }[] = [];

  for (let i = solidEnd; i < visibleCount; i++) {
    const rawOpacity = safeFeather === 0 ? 1 : (remaining - i) / safeFeather;
    const opacity = Math.min(1, Math.max(0, rawOpacity));
    fading.push({ char: text[i], opacity, index: i });
  }

  const hidden = text.slice(visibleCount);

  // Advance cursor by full text length so downstream elements start sequentially
  cursor.remaining = Math.max(0, remaining - len);

  return { solid, fading, hidden, visibleCount };
}
