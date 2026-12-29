"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "./buddyStore";
import { saveSoundPreference } from "./buddyPreferences";
import { stopInworldSpeech, unlockInworldAudio } from "@/lib/inworldTtsClient";

/**
 * Compact navbar perch slot where Buddy rests when parked in the header.
 */
export default function BuddyNavbarControls() {
  return (
    <span
      data-buddy-perch=""
      aria-hidden="true"
      className="buddy-perch-slot inline-flex shrink-0"
    />
  );
}

export interface BuddySoundToggleProps {
  /** Whether turning sound on dispatches `buddy:voice-enabled` to replay the active line. */
  dispatchReplayEvent?: boolean;
  className?: string;
}

/**
 * Reusable synchronized Sound Off / On pill backed solely by `buddyStore`
 * and persisted via `buddyPreferences`. Shared between the site and preloader.
 */
export function BuddySoundToggle({
  dispatchReplayEvent = true,
  className = "",
}: BuddySoundToggleProps) {
  const snap = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );
  const reduceMotion = useReducedMotion();

  const handleToggleVoice = () => {
    const next = !snap.voiceEnabled;
    saveSoundPreference(next ? "on" : "off");
    updateBuddyState({ voiceEnabled: next });
    if (next) {
      unlockInworldAudio();
      if (dispatchReplayEvent) {
        window.dispatchEvent(new Event("buddy:voice-enabled"));
      }
    } else {
      stopInworldSpeech();
      updateBuddyState({ isTalking: false });
    }
  };

  const isOn = snap.voiceEnabled;

  return (
    <motion.button
      type="button"
      onClick={handleToggleVoice}
      aria-pressed={isOn}
      aria-label={isOn ? "Turn Buddy sound off" : "Turn Buddy sound on"}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      className={`flex h-9 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full border pl-3.5 pr-1 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] backdrop-blur-xl shadow-lg bg-[var(--bg-main)]/85 ${
        isOn
          ? "border-[var(--border-light)]"
          : "border-[var(--border-subtle)]"
      } ${className}`}
    >
      {/* Left label */}
      <span className="select-none text-[var(--text-muted)]"> Sound</span>

      {/* Full-height sliding Off / On toggle */}
      <span
        aria-hidden="true"
        className="relative grid h-full grid-cols-2 items-center rounded-full bg-[var(--text-muted)]/10 p-0.5"
      >
        <motion.span
          initial={false}
          animate={{ x: isOn ? "100%" : "0%" }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 520, damping: 36 }
          }
          className={`pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full shadow-sm transition-colors duration-200 ${
            isOn
              ? "bg-[var(--google-green)]"
              : "border border-[var(--border-light)] bg-[var(--bg-main)]"
          }`}
        />

        <span
          className={`relative z-10 flex h-full items-center justify-center px-2.5 transition-colors duration-200 select-none ${
            !isOn
              ? "font-semibold text-[var(--text-main)]"
              : "text-[var(--text-muted)]"
          }`}
        >
          Off
        </span>

        <span
          className={`relative z-10 flex h-full items-center justify-center px-2.5 transition-colors duration-200 select-none ${
            isOn ? "font-semibold text-white" : "text-[var(--text-muted)]"
          }`}
        >
          On
        </span>
      </span>
    </motion.button>
  );
}

/**
 * Floating bottom-center pill with "Sound" label on the left and a full-height
 * sliding Off / On toggle on the right for Buddy's Inworld TTS voice (`Arthur`).
 * Automatically hides while the user scrolls.
 */
export function BuddySoundPill() {
  const snap = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );
  const reduceMotion = useReducedMotion();
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    // Unlock Web Audio on the first user interaction since sound is on by default
    const unlockOnce = () => {
      if (getBuddySnapshot().voiceEnabled) {
        unlockInworldAudio();
      }
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
  }, []);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      if (Math.abs(currentY - lastScrollYRef.current) < 2) return;
      lastScrollYRef.current = currentY;

      setIsScrolling(true);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        scrollTimerRef.current = null;
        setIsScrolling(false);
      }, 450);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  if (snap.preloaderActive || !snap.preloaderDone) return null;

  return (
    <motion.div
      initial={false}
      animate={
        isScrolling
          ? { opacity: 0, y: 14, scale: 0.96 }
          : { opacity: 1, y: 0, scale: 1 }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
      }
      className={`fixed bottom-[70px] md:bottom-3.5 left-1/2 -translate-x-1/2 z-[55] ${
        isScrolling ? "pointer-events-none" : ""
      }`}
    >
      <BuddySoundToggle />
    </motion.div>
  );
}
