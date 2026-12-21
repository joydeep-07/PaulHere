"use client";

import React from "react";

const PALETTE = {
  warm: {
    stroke: "#fdba74",
    accent: "#fb7185",
    pulse: "#fff7ed",
    viaFill: "#09090b",
  },
  cool: {
    stroke: "#6ee7b7",
    accent: "#38bdf8",
    pulse: "#ecfdf5",
    viaFill: "#09090b",
  },
  blue: {
    stroke: "#7dd3fc",
    accent: "#38bdf8",
    pulse: "#f0f9ff",
    viaFill: "#09090b",
  },
  emerald: {
    stroke: "#6ee7b7",
    accent: "#10b981",
    pulse: "#ecfdf5",
    viaFill: "#09090b",
  },
  amber: {
    stroke: "#fde68a",
    accent: "#f59e0b",
    pulse: "#fefce8",
    viaFill: "#09090b",
  },
};

export default function Circuit({
  variant = "warm",
  pulseGroup = "card-1",
  maskId,
  className = "",
}) {
  const { stroke, accent, pulse, viaFill } = PALETTE[variant] || PALETTE.warm;
  const pulsePrefix =
    pulseGroup === "card-1" ? "circuit-pulse-1" : "circuit-pulse-2";
  const gradId = `${maskId}-grad`;

  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-40 mix-blend-screen transition-opacity duration-500 group-hover:opacity-75 ${className}`}
      viewBox="0 0 400 600"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="74%" cy="24%" r="76%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="58%" stopColor="white" stopOpacity="0.52" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect width="400" height="600" fill={`url(#${gradId})`} />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`} strokeLinecap="round" strokeLinejoin="round">
        {/* Fine Engineering Micro-Grid */}
        <path
          d="M0 60 H400 M0 120 H400 M0 180 H400 M0 240 H400 M0 300 H400 M0 360 H400 M0 420 H400 M66 0 V600 M132 0 V600 M198 0 V600 M264 0 V600 M330 0 V600"
          stroke={stroke}
          strokeWidth="0.45"
          strokeOpacity="0.16"
          strokeDasharray="1.5 4.5"
        />

        {/* Fiducial Alignment Crosshairs */}
        <g stroke={stroke} strokeWidth="0.7" strokeOpacity="0.35">
          <path d="M128 56 V64 M124 60 H132" />
          <path d="M330 116 V124 M326 120 H334" />
          <path d="M198 236 V244 M194 240 H202" />
        </g>

        {/* 5-Lane High-Density Diagonal-Turn Bus from Top-Right */}
        <g stroke={stroke}>
          <path
            d="M415 24 H335 L305 54 H215 L188 81 V148 L158 178 H92 L72 198 V255"
            strokeWidth="1.25"
            strokeOpacity="0.62"
          />
          <path
            d="M415 34 H340 L310 64 H222 L196 90 V155 L165 186 H98 L80 204 V268"
            strokeWidth="1"
            strokeOpacity="0.48"
          />
          <path
            d="M415 44 H345 L315 74 H229 L204 99 V162 L172 194 H104 L88 210 V282"
            strokeWidth="0.9"
            strokeOpacity="0.38"
          />
          <path
            d="M415 54 H350 L320 84 H236 L212 108 V169 L179 202 H110"
            strokeWidth="0.85"
            strokeOpacity="0.3"
          />
          <path
            d="M415 64 H355 L325 94 H243 L220 117 V176"
            strokeWidth="0.8"
            strokeOpacity="0.24"
          />
        </g>

        {/* Secondary Cross-Routing & Sensor Branches */}
        <g stroke={accent}>
          <path d="M260 -10 V32 L282 54" strokeWidth="1" strokeOpacity="0.48" />
          <path d="M368 -10 V18 L345 41" strokeWidth="1" strokeOpacity="0.42" />
          <path
            d="M385 88 H352 L328 112 V185 L356 213 V295 L332 319 V390"
            strokeWidth="1.15"
            strokeOpacity="0.52"
          />
          <path
            d="M395 104 H362 L340 126 V192 L366 218 V288"
            strokeWidth="0.85"
            strokeOpacity="0.36"
          />
          <path
            d="M158 178 V238 L132 264 V315"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <path
            d="M215 198 H172 L152 218"
            strokeWidth="0.9"
            strokeOpacity="0.38"
          />
        </g>

        {/* Multi-Pin QFP Controller IC */}
        <g stroke={stroke}>
          <rect
            x="236"
            y="132"
            width="46"
            height="46"
            rx="4"
            strokeWidth="1.35"
            strokeOpacity="0.72"
            fill={stroke}
            fillOpacity="0.07"
          />
          <rect
            x="246"
            y="142"
            width="26"
            height="26"
            rx="2"
            strokeWidth="0.8"
            strokeOpacity="0.45"
            strokeDasharray="2 2"
          />
          <path
            d="M259 132 V142 M259 168 V178 M236 155 H246 M272 155 H282"
            strokeWidth="0.8"
            strokeOpacity="0.5"
          />
          <path
            d="M243 132 V122 M251 132 V122 M259 132 V122 M267 132 V122 M275 132 V122
               M243 178 V188 M251 178 V188 M259 178 V188 M267 178 V188 M275 178 V188
               M236 139 H226 M236 147 H226 M236 155 H226 M236 163 H226 M236 171 H226
               M282 139 H292 M282 147 H292 M282 155 H292 M282 163 H292 M282 171 H292"
            strokeWidth="1"
            strokeOpacity="0.58"
          />
          <path
            d="M292 147 H318 L328 157"
            strokeWidth="1"
            strokeOpacity="0.5"
          />
          <path
            d="M292 163 H312 L322 173"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <path
            d="M251 188 V215 L234 232 H196"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
        </g>

        {/* SMD Resistor / Capacitor Banks */}
        <g stroke={stroke} strokeWidth="1" strokeOpacity="0.6">
          <rect
            x="118"
            y="132"
            width="14"
            height="6"
            rx="1"
            fill={stroke}
            fillOpacity="0.12"
          />
          <path d="M112 135 H118 M132 135 H140" />
          <rect
            x="118"
            y="144"
            width="14"
            height="6"
            rx="1"
            fill={stroke}
            fillOpacity="0.12"
          />
          <path d="M112 147 H118 M132 147 H140" />
          <rect
            x="302"
            y="238"
            width="6"
            height="14"
            rx="1"
            fill={accent}
            fillOpacity="0.14"
            stroke={accent}
          />
          <path d="M305 230 V238 M305 252 V262" stroke={accent} />
        </g>

        {/* Animated Signal Pulses */}
        <path
          className={`${pulsePrefix}a`}
          d="M415 24 H335 L305 54 H215 L188 81 V148 L158 178 H92 L72 198 V255"
          stroke={pulse}
          strokeWidth="1.9"
          strokeDasharray="24 440"
        />
        <path
          className={`${pulsePrefix}b`}
          d="M385 88 H352 L328 112 V185 L356 213 V295 L332 319 V390"
          stroke={pulse}
          strokeWidth="1.6"
          strokeDasharray="18 390"
        />
        <path
          className={`${pulsePrefix}c`}
          d="M415 44 H345 L315 74 H229 L204 99 V162 L172 194 H104 L88 210 V282"
          stroke={accent}
          strokeWidth="1.6"
          strokeDasharray="20 420"
        />

        {/* Solder Vias & Terminal Nodes */}
        <g stroke={stroke}>
          <circle cx="72" cy="255" r="4" fill={viaFill} strokeWidth="1.5" />
          <circle cx="80" cy="268" r="2.8" fill={stroke} />
          <circle cx="88" cy="282" r="2.2" fill={accent} stroke={accent} />
          <circle cx="132" cy="315" r="3.5" fill={viaFill} strokeWidth="1.3" />
          <circle cx="196" cy="232" r="3" fill={stroke} />
          <circle
            cx="332"
            cy="390"
            r="4"
            fill={viaFill}
            strokeWidth="1.5"
            stroke={accent}
          />
          <circle cx="366" cy="288" r="2.5" fill={accent} stroke={accent} />
        </g>
      </g>
    </svg>
  );
}
