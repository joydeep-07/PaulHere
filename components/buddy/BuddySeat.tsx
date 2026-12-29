"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import { BUDDY_WAYPOINTS } from "./buddyConfig";
import { getBuddySnapshot, subscribeBuddy } from "./buddyStore";

export interface BuddySeatProps {
  id: keyof typeof BUDDY_WAYPOINTS | string;
  line?: string;
  className?: string;
  align?: "left" | "right";
  spotSize?: number;
}

// Smoothstep easing for ultra-silky faded -> dark ink transition
function smoothstep01(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

const MIN_OPACITY = 0.22;
const FEATHER_WORDS = 2.4;

/**
 * Marks a waypoint slot inside a portfolio section where the persistent 3D
 * Buddy character docks as the user scrolls. Shows the complete line in faded
 * text and glides a silky, feathered ink fade from faded to full contrast.
 */
export default function BuddySeat({
  id,
  line,
  className = "",
  align = "left",
  spotSize = 76,
}: BuddySeatProps) {
  const snap = useSyncExternalStore(
    subscribeBuddy,
    getBuddySnapshot,
    getBuddySnapshot,
  );

  const spec = BUDDY_WAYPOINTS[id];
  const isSilent = Boolean(spec?.silent && !line);
  const baseLine = isSilent ? "" : (line ?? spec?.line ?? "");
  const isActive = !isSilent && snap.activeSeatId === id;
  const activeLine = isActive && snap.seatLine ? snap.seatLine : baseLine;
  const words = useMemo(() => activeLine.split(/\s+/).filter(Boolean), [activeLine]);

  if (isSilent) {
    return null;
  }

  // Move a wide feathered wave across the full line for silky GPU-composited fading
  const cursor = isActive ? snap.revealProgress * (words.length + FEATHER_WORDS) : 0;

  return (
    <div
      data-waypoint={id}
      data-buddy-seat={id}
      className={`buddy-seat ${isActive ? "is-active" : ""} ${
        align === "right" ? "flex-row-reverse text-right" : "flex-row text-left"
      } ${className}`}
    >
      <span
        data-buddy-spot={id}
        data-buddy-scale={spec?.scale ?? 1}
        aria-hidden="true"
        className="shrink-0"
        style={{
          width: `${spotSize}px`,
          height: `${spotSize}px`,
        }}
      />

      <p
        data-buddy-say={id}
        data-line={activeLine}
        aria-live={isActive ? "polite" : undefined}
        className={`buddy-say ${
          align === "right" ? "buddy-say-right" : "buddy-say-left"
        }`}
      >
        {words.map((word, idx) => {
          const t = isActive ? smoothstep01((cursor - idx) / FEATHER_WORDS) : 0;
          const opacity = MIN_OPACITY + (1 - MIN_OPACITY) * t;
          return (
            <span
              key={`${idx}-${word}`}
              className="buddy-word"
              style={{ opacity: Number(opacity.toFixed(3)) }}
            >
              {word}
              {idx < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </p>
    </div>
  );
}
