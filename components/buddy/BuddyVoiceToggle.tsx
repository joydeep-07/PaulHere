"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "./buddyStore";
import {
  stopInworldSpeech,
  unlockInworldAudio,
} from "@/lib/inworldTtsClient";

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

/**
 * Floating bottom-center pill toggle (`Sound : On` / `Sound : Off`) for Buddy's
 * Inworld TTS voice (`Arthur`). Automatically hides while the user scrolls.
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

  const handleToggleVoice = () => {
    const next = !snap.voiceEnabled;
    updateBuddyState({ voiceEnabled: next });
    if (next) {
      unlockInworldAudio();
      window.dispatchEvent(new Event("buddy:voice-enabled"));
    } else {
      stopInworldSpeech();
      updateBuddyState({ isTalking: false });
    }
  };

  return (
    <div
      className={`fixed bottom-[76px] md:bottom-6 left-1/2 -translate-x-1/2 z-[55] ${
        isScrolling ? "pointer-events-none" : ""
      }`}
    >
      <motion.button
        type="button"
        onClick={handleToggleVoice}
        aria-pressed={snap.voiceEnabled}
        aria-label={
          snap.voiceEnabled ? "Turn Buddy sound off" : "Turn Buddy sound on"
        }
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
        className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-[12.5px] font-medium tracking-[0.01em] backdrop-blur-xl shadow-lg transition-colors duration-200 ${
          snap.voiceEnabled
            ? "border-[var(--google-green)]/45 bg-[var(--bg-main)]/85 text-[var(--text-main)] hover:border-[var(--google-green)]/70"
            : "border-[var(--border-subtle)]/70 bg-[var(--bg-main)]/85 text-[var(--text-main)] hover:border-[var(--border-strong)]"
        }`}
      >
        {snap.voiceEnabled ? (
          <Volume2 className="h-3.5 w-3.5 text-[var(--google-green)]" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        )}
        <span className="text-[var(--text-muted)]">Sound :</span>
        <span
          className={
            snap.voiceEnabled
              ? "min-w-[22px] text-left font-semibold text-[var(--google-green)]"
              : "min-w-[22px] text-left font-semibold text-[var(--text-main)]"
          }
        >
          {snap.voiceEnabled ? "On" : "Off"}
        </span>
      </motion.button>
    </div>
  );
}
