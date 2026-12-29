"use client";

import type { BuddyExpression } from "./buddyConfig";

export type BuddyCue =
  | {
      type: "gaze";
      /** CSS selector for the DOM element Buddy should look toward */
      selector: string;
      /** How long to hold the gaze lock (ms) */
      durationMs?: number;
      expression?: BuddyExpression;
      hop?: boolean;
    }
  | {
      type: "speak";
      seatId: string;
      line: string;
      expression: BuddyExpression;
      /** Optional element selector to look toward while speaking */
      gazeSelector?: string;
      gazeDurationMs?: number;
      hop?: boolean;
      /** Prevents replaying the same cue on repeat scroll triggers */
      onceKey?: string;
    }
  | {
      type: "react";
      line: string;
      expression: BuddyExpression;
      hop?: boolean;
    }
  | {
      type: "clear-gaze";
    };

type CueListener = (cue: BuddyCue) => void;

const listeners = new Set<CueListener>();

export function emitBuddyCue(cue: BuddyCue): void {
  for (const listener of listeners) {
    listener(cue);
  }
}

export function subscribeBuddyCues(listener: CueListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
