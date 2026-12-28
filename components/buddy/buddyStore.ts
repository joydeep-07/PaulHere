"use client";

import type { BuddyExpression, BuddyOutfit } from "./buddyConfig";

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
  /** On `/`, waits until the Hero GSAP loading animation is almost done before leaving Navbar */
  heroIntroReady: boolean;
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
  heroIntroReady: false,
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
