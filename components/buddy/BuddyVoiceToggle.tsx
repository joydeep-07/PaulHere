"use client";

import React from "react";

/**
 * Compact navbar perch slot where Buddy rests when scrolling between sections.
 * Text-only mode — no voice toggle button.
 */
export default function BuddyNavbarControls() {
  return (
    <div className="flex items-center shrink-0">
      <span
        data-buddy-perch=""
        aria-hidden="true"
        className="buddy-perch-slot inline-flex"
      />
    </div>
  );
}
