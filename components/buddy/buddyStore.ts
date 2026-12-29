"use client";

import type { BuddyExpression, BuddyOutfit } from "./buddyConfig";

export type BuddyPreloaderPhase =
  | "idle"
  | "card"
  | "morph"
  | "intro-flight"
  | "done";

export interface BuddySnapshot {
  outfit: BuddyOutfit;
  activeSeatId: string | null;
  expression: BuddyExpression;
  /** Current line being displayed in the active seat */
  seatLine: string | null;
  /** Continuous 0..1 progress driving the ultra-smooth faded -> dark text sweep */
  revealProgress: number;
  /** Whether Buddy's mouth animation is gently active while revealing text */
  isTalking: boolean;
  /** Brief floating toast line shown beside the perch when tapping Buddy while perched */
  perchLine: string | null;
  /** Whether Inworld TTS (Arthur) voice playback is enabled */
  voiceEnabled: boolean;
  /** True when the TTS provider's free-tier quota/limit is exhausted; locks the sound toggle off */
  voiceLimitExhausted: boolean;
  /** Whether the initial preloader overlay is currently mounted/blocking */
  preloaderActive: boolean;
  /** Exact phase of the card -> morph -> continuous speaking flight -> done sequence */
  preloaderPhase: BuddyPreloaderPhase;
  /** Caption shown attached to Buddy during the continuous intro flight */
  preloaderLine: string | null;
  /** Whether the user has completed or skipped the preloader in this load */
  preloaderDone: boolean;
  /** Flipped true mid-flight so the Hero animates smoothly behind the fading backdrop */
  heroRevealStarted: boolean;
  /** On `/`, waits until the Hero GSAP loading animation is ready to reveal Buddy */
  heroIntroReady: boolean;
  /** On mobile, expands the top Navbar like a ContextMeter card with big Buddy left & text right */
  mobileExpanded: boolean;
  /** Line displayed inside the expanded mobile Navbar card */
  mobileLine: string | null;
  mounted: boolean;
}

type Listener = () => void;

let state: BuddySnapshot = {
  outfit: "bare",
  activeSeatId: null,
  expression: "happy",
  seatLine: null,
  revealProgress: 0,
  isTalking: false,
  perchLine: null,
  voiceEnabled: false,
  voiceLimitExhausted: false,
  preloaderActive: false,
  preloaderPhase: "idle",
  preloaderLine: null,
  preloaderDone: false,
  heroRevealStarted: false,
  heroIntroReady: false,
  mobileExpanded: false,
  mobileLine: null,
  mounted: false,
};

const listeners = new Set<Listener>();

export function getBuddySnapshot(): BuddySnapshot {
  return state;
}

export function subscribeBuddy(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateBuddyState(patch: Partial<BuddySnapshot>) {
  let changed = false;
  for (const key of Object.keys(patch) as (keyof BuddySnapshot)[]) {
    if (state[key] !== patch[key]) {
      changed = true;
      break;
    }
  }
  if (!changed) return;
  state = { ...state, ...patch };
  for (const listener of listeners) {
    listener();
  }
}
