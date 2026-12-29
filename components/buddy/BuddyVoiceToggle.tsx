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
} from "./buddyStore";
import { unlockInworldAudio } from "@/lib/inworldTtsClient";
import BuddySoundToggle from "./BuddySoundToggle";

export { BuddySoundToggle };
export type { BuddySoundToggleProps } from "./BuddySoundToggle";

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
