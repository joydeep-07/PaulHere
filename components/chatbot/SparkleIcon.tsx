"use client";

import React, { useId } from "react";

interface SparkleIconProps {
  size?: number;
  className?: string;
  animate?: boolean;
  glow?: boolean;
}

/**
 * Four-point gradient star / sparkle mark using CSS custom properties for colors
 * and ambient bloom, with unique SVG gradient IDs per instance.
 */
export default function SparkleIcon({
  size = 42,
  className = "",
  animate = false,
  glow = false,
}: SparkleIconProps) {
  const uid = useId().replace(/:/g, "");
  const gradMainId = `sparkle-main-${uid}`;
  const gradAccentId = `sparkle-accent-${uid}`;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {glow && (
        <span
          className="pointer-events-none absolute inset-0 rounded-full opacity-75 blur-xl"
          style={{ background: "var(--sparkle-bloom)" }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 ${animate ? "animate-pulse" : ""}`}
      >
        <defs>
          <linearGradient
            id={gradMainId}
            x1="6"
            y1="8"
            x2="42"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" style={{ stopColor: "var(--google-yellow)" }} />
            <stop offset="32%" style={{ stopColor: "var(--google-red)" }} />
            <stop offset="68%" style={{ stopColor: "var(--chat-accent)" }} />
            <stop offset="100%" style={{ stopColor: "var(--google-blue)" }} />
          </linearGradient>
          <radialGradient
            id={gradAccentId}
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(32 18) rotate(130) scale(28)"
          >
            <stop
              offset="0%"
              style={{ stopColor: "var(--google-blue)", stopOpacity: 0.92 }}
            />
            <stop
              offset="55%"
              style={{ stopColor: "var(--google-blue)", stopOpacity: 0.18 }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "var(--google-green)", stopOpacity: 0 }}
            />
          </radialGradient>
        </defs>
        <path
          d="M24 3C24.7 15.2 32.8 23.3 45 24C32.8 24.7 24.7 32.8 24 45C23.3 32.8 15.2 24.7 3 24C15.2 23.3 23.3 15.2 24 3Z"
          fill={`url(#${gradMainId})`}
        />
        <path
          d="M24 3C24.7 15.2 32.8 23.3 45 24C32.8 24.7 24.7 32.8 24 45C23.3 32.8 15.2 24.7 3 24C15.2 23.3 23.3 15.2 24 3Z"
          fill={`url(#${gradAccentId})`}
        />
      </svg>
    </span>
  );
}
