"use client";

import React, { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  getBuddySnapshot,
  subscribeBuddy,
  updateBuddyState,
} from "./buddyStore";
import { saveSoundPreference } from "./buddyPreferences";
import {
  playUiToggleSound,
  stopInworldSpeech,
  unlockInworldAudio,
} from "@/lib/inworldTtsClient";

export interface BuddySoundToggleProps {
  /** Whether turning sound on dispatches `buddy:voice-enabled` to replay the active line. */
  dispatchReplayEvent?: boolean;
  className?: string;
}

/**
 * Reusable synchronized Sound Off / On pill backed solely by `buddyStore`
 * and persisted via `buddyPreferences`. Shared between the main website and preloader.
 */
export default function BuddySoundToggle({
  dispatchReplayEvent = true,
  className = "",
}: BuddySoundToggleProps) {
  const snap = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );
  const reduceMotion = useReducedMotion();

  const isExhausted = snap.voiceLimitExhausted;
  const isOn = !isExhausted && snap.voiceEnabled;

  const handleToggleVoice = () => {
    if (isExhausted) return;
    const next = !snap.voiceEnabled;
    saveSoundPreference(next ? "on" : "off");
    updateBuddyState({ voiceEnabled: next });
    if (next) {
      unlockInworldAudio();
      playUiToggleSound(true);
      if (dispatchReplayEvent) {
        window.dispatchEvent(new Event("buddy:voice-enabled"));
      }
    } else {
      playUiToggleSound(false);
      stopInworldSpeech();
      window.dispatchEvent(new Event("buddy:voice-disabled"));
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleToggleVoice}
      disabled={isExhausted}
      aria-disabled={isExhausted}
      aria-pressed={isOn}
      title={
        isExhausted
          ? "Voice limit reached — sound is temporarily unavailable"
          : isOn
            ? "Turn Buddy sound off"
            : "Turn Buddy sound on"
      }
      aria-label={
        isExhausted
          ? "Buddy sound disabled: free-tier voice limit reached"
          : isOn
            ? "Turn Buddy sound off"
            : "Turn Buddy sound on"
      }
      whileTap={reduceMotion || isExhausted ? undefined : { scale: 1 }}
      className={`flex h-9 items-center gap-3 whitespace-nowrap rounded-full border pl-3.5 pr-1 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] backdrop-blur-xl shadow-lg bg-[var(--bg-main)]/85 transition-opacity duration-200 ${
        isExhausted
          ? "cursor-not-allowed opacity-50 border-[var(--border-subtle)]"
          : isOn
            ? "cursor-pointer border-[var(--border-light)]"
            : "cursor-pointer border-[var(--border-subtle)]"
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
