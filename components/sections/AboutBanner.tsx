"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import me from "../../app/assets/images/me.jpeg";
import CircularText from "../ui/CircularText";

interface CircuitOverlayProps {
  variant: "warm" | "cool";
  maskId: string;
}

const CircuitOverlay: React.FC<CircuitOverlayProps> = ({ variant, maskId }) => {
  const isWarm = variant === "warm";
  const strokeColor = isWarm ? "#fdba74" : "#6ee7b7";
  const accentStroke = isWarm ? "#fb7185" : "#38bdf8";
  const pulseColor = isWarm ? "#fff7ed" : "#ecfdf5";

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40 mix-blend-screen transition-opacity duration-500 group-hover:opacity-75"
      viewBox="0 0 400 600"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`${maskId}-grad`} cx="74%" cy="24%" r="76%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="58%" stopColor="white" stopOpacity="0.52" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect width="400" height="600" fill={`url(#${maskId}-grad)`} />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        {/* Fine Engineering Micro-Grid & Fiducial Crosshairs */}
        <path
          d="M0 60 H400 M0 120 H400 M0 180 H400 M0 240 H400 M0 300 H400 M0 360 H400 M0 420 H400 M66 0 V600 M132 0 V600 M198 0 V600 M264 0 V600 M330 0 V600"
          stroke={strokeColor}
          strokeWidth="0.45"
          strokeOpacity="0.16"
          strokeDasharray="1.5 4.5"
        />

        {/* Fiducial alignment markers */}
        <g stroke={strokeColor} strokeWidth="0.7" strokeOpacity="0.35">
          <path d="M128 56 V64 M124 60 H132" />
          <path d="M330 116 V124 M326 120 H334" />
          <path d="M198 236 V244 M194 240 H202" />
        </g>

        {isWarm ? (
          /* CARD /01: Dense Parallel Bus Matrix & Telemetry Controller */
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* 5-Lane High-Density Diagonal-Turn Bus from Top-Right */}
            <g stroke={strokeColor}>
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
            <g stroke={accentStroke}>
              <path
                d="M260 -10 V32 L282 54"
                strokeWidth="1"
                strokeOpacity="0.48"
              />
              <path
                d="M368 -10 V18 L345 41"
                strokeWidth="1"
                strokeOpacity="0.42"
              />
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

            {/* Multi-Pin QFP Controller IC at (256, 152) */}
            <g stroke={strokeColor}>
              <rect
                x="236"
                y="132"
                width="46"
                height="46"
                rx="4"
                strokeWidth="1.35"
                strokeOpacity="0.72"
                fill={strokeColor}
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
              {/* Internal die lines */}
              <path
                d="M259 132 V142 M259 168 V178 M236 155 H246 M272 155 H282"
                strokeWidth="0.8"
                strokeOpacity="0.5"
              />

              {/* 20 Pins around IC (5 per side) */}
              <path
                d="M243 132 V122 M251 132 V122 M259 132 V122 M267 132 V122 M275 132 V122
                   M243 178 V188 M251 178 V188 M259 178 V188 M267 178 V188 M275 178 V188
                   M236 139 H226 M236 147 H226 M236 155 H226 M236 163 H226 M236 171 H226
                   M282 139 H292 M282 147 H292 M282 155 H292 M282 163 H292 M282 171 H292"
                strokeWidth="1"
                strokeOpacity="0.58"
              />

              {/* Post-IC Routing */}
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
            <g stroke={strokeColor} strokeWidth="1" strokeOpacity="0.6">
              <rect
                x="118"
                y="132"
                width="14"
                height="6"
                rx="1"
                fill={strokeColor}
                fillOpacity="0.12"
              />
              <path d="M112 135 H118 M132 135 H140" />
              <rect
                x="118"
                y="144"
                width="14"
                height="6"
                rx="1"
                fill={strokeColor}
                fillOpacity="0.12"
              />
              <path d="M112 147 H118 M132 147 H140" />

              <rect
                x="302"
                y="238"
                width="6"
                height="14"
                rx="1"
                fill={accentStroke}
                fillOpacity="0.14"
                stroke={accentStroke}
              />
              <path d="M305 230 V238 M305 252 V262" stroke={accentStroke} />
            </g>

            {/* Animated Signal Pulses */}
            <path
              className="circuit-pulse-1a"
              d="M415 24 H335 L305 54 H215 L188 81 V148 L158 178 H92 L72 198 V255"
              stroke={pulseColor}
              strokeWidth="1.9"
              strokeDasharray="24 440"
            />
            <path
              className="circuit-pulse-1b"
              d="M385 88 H352 L328 112 V185 L356 213 V295 L332 319 V390"
              stroke={pulseColor}
              strokeWidth="1.6"
              strokeDasharray="18 390"
            />
            <path
              className="circuit-pulse-1c"
              d="M415 44 H345 L315 74 H229 L204 99 V162 L172 194 H104 L88 210 V282"
              stroke={accentStroke}
              strokeWidth="1.6"
              strokeDasharray="20 420"
            />

            {/* Solder Vias & Terminal Nodes */}
            <g stroke={strokeColor}>
              <circle cx="72" cy="255" r="4" fill="#09090b" strokeWidth="1.5" />
              <circle cx="80" cy="268" r="2.8" fill={strokeColor} />
              <circle
                cx="88"
                cy="282"
                r="2.2"
                fill={accentStroke}
                stroke={accentStroke}
              />
              <circle
                cx="132"
                cy="315"
                r="3.5"
                fill="#09090b"
                strokeWidth="1.3"
              />
              <circle cx="196" cy="232" r="3" fill={strokeColor} />
              <circle
                cx="332"
                cy="390"
                r="4"
                fill="#09090b"
                strokeWidth="1.5"
                stroke={accentStroke}
              />
              <circle
                cx="366"
                cy="288"
                r="2.5"
                fill={accentStroke}
                stroke={accentStroke}
              />
            </g>
          </g>
        ) : (
          /* CARD /02: Distributed Mesh Fabric, Dual-Rail Bus & Core Processor */
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Dual-Rail Vertical & Stepped Backbone */}
            <g stroke={strokeColor}>
              <path
                d="M175 -15 V42 L202 69 V118 L234 150 H298 L328 180 V268 L294 302 H238 L208 332 V405"
                strokeWidth="1.3"
                strokeOpacity="0.62"
              />
              <path
                d="M187 -15 V37 L214 64 V112 L242 140 H305 L339 174 V274 L301 312 H246 L218 340 V392"
                strokeWidth="0.95"
                strokeOpacity="0.46"
              />
              <path
                d="M199 -15 V32 L226 59 V106 L250 130 H312 L350 168 V280"
                strokeWidth="0.8"
                strokeOpacity="0.32"
              />
            </g>

            {/* Stepped Mesh Interconnects & Side Spurs */}
            <g stroke={accentStroke}>
              <path
                d="M415 92 H345 L318 119 H278"
                strokeWidth="1.15"
                strokeOpacity="0.54"
              />
              <path
                d="M415 106 H352 L326 132 H288"
                strokeWidth="0.85"
                strokeOpacity="0.38"
              />
              <path
                d="M202 88 H134 L104 118 V166 L76 194 V246"
                strokeWidth="1.1"
                strokeOpacity="0.5"
              />
              <path
                d="M134 88 L112 66 H68 L52 82"
                strokeWidth="0.95"
                strokeOpacity="0.42"
              />
              <path
                d="M104 142 H62 L44 160"
                strokeWidth="0.85"
                strokeOpacity="0.36"
              />
              <path
                d="M328 228 H372 L392 248 V318 L366 344"
                strokeWidth="1.05"
                strokeOpacity="0.46"
              />
            </g>

            {/* Core Compute Block with Cross-Pins at (258, 212) */}
            <g stroke={strokeColor}>
              <rect
                x="234"
                y="188"
                width="52"
                height="52"
                rx="6"
                strokeWidth="1.35"
                strokeOpacity="0.72"
                fill={strokeColor}
                fillOpacity="0.06"
              />
              <rect
                x="245"
                y="199"
                width="30"
                height="30"
                rx="3"
                strokeWidth="0.95"
                strokeOpacity="0.55"
              />
              {/* Diagonal cross-brace inside core */}
              <path
                d="M245 199 L275 229 M275 199 L245 229"
                strokeWidth="0.7"
                strokeOpacity="0.35"
              />

              {/* Core Bus Leads */}
              <path
                d="M244 188 V176 M254 188 V176 M266 188 V176 M276 188 V176
                   M244 240 V252 M254 240 V252 M266 240 V252 M276 240 V252
                   M234 198 H222 M234 210 H222 M234 220 H222 M234 230 H222
                   M286 198 H298 M286 210 H298 M286 220 H298 M286 230 H298"
                strokeWidth="1"
                strokeOpacity="0.55"
              />

              {/* Downstream Feedback Loop */}
              <path
                d="M222 220 H182 L162 240 V288 L142 308"
                strokeWidth="1"
                strokeOpacity="0.46"
              />
              <path
                d="M254 252 V276 L236 294"
                strokeWidth="0.9"
                strokeOpacity="0.4"
              />
            </g>

            {/* Capacitor / Filter Pairs */}
            <g stroke={accentStroke} strokeWidth="1" strokeOpacity="0.62">
              <path d="M148 168 V182 M154 168 V182" />
              <path d="M142 175 H148 M154 175 H166" />
              <rect
                x="272"
                y="108"
                width="12"
                height="6"
                rx="1"
                stroke={strokeColor}
                fill={strokeColor}
                fillOpacity="0.12"
              />
            </g>

            {/* Animated Signal Pulses */}
            <path
              className="circuit-pulse-2a"
              d="M175 -15 V42 L202 69 V118 L234 150 H298 L328 180 V268 L294 302 H238 L208 332 V405"
              stroke={pulseColor}
              strokeWidth="1.9"
              strokeDasharray="26 450"
            />
            <path
              className="circuit-pulse-2b"
              d="M202 88 H134 L104 118 V166 L76 194 V246"
              stroke={pulseColor}
              strokeWidth="1.6"
              strokeDasharray="18 330"
            />
            <path
              className="circuit-pulse-2c"
              d="M415 92 H345 L318 119 H278"
              stroke={accentStroke}
              strokeWidth="1.7"
              strokeDasharray="16 210"
            />

            {/* Solder Vias & Terminal Nodes */}
            <g stroke={strokeColor}>
              <circle
                cx="208"
                cy="405"
                r="4"
                fill="#09090b"
                strokeWidth="1.5"
              />
              <circle cx="218" cy="392" r="2.6" fill={strokeColor} />
              <circle
                cx="76"
                cy="246"
                r="4"
                fill="#09090b"
                strokeWidth="1.5"
                stroke={accentStroke}
              />
              <circle
                cx="52"
                cy="82"
                r="3"
                fill={accentStroke}
                stroke={accentStroke}
              />
              <circle
                cx="44"
                cy="160"
                r="2.5"
                fill={accentStroke}
                stroke={accentStroke}
              />
              <circle
                cx="142"
                cy="308"
                r="3.5"
                fill="#09090b"
                strokeWidth="1.3"
              />
              <circle
                cx="366"
                cy="344"
                r="3.5"
                fill="#09090b"
                strokeWidth="1.3"
                stroke={accentStroke}
              />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
};

const AboutBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Card 1 (/01) signal pulses
      gsap.fromTo(
        ".circuit-pulse-1a",
        { strokeDashoffset: 464 },
        { strokeDashoffset: 0, duration: 3.4, repeat: -1, ease: "none" },
      );
      gsap.fromTo(
        ".circuit-pulse-1b",
        { strokeDashoffset: 408 },
        {
          strokeDashoffset: 0,
          duration: 4.1,
          delay: 0.9,
          repeat: -1,
          ease: "none",
        },
      );
      gsap.fromTo(
        ".circuit-pulse-1c",
        { strokeDashoffset: 440 },
        {
          strokeDashoffset: 0,
          duration: 3.8,
          delay: 1.7,
          repeat: -1,
          ease: "none",
        },
      );

      // Card 2 (/02) signal pulses
      gsap.fromTo(
        ".circuit-pulse-2a",
        { strokeDashoffset: 476 },
        { strokeDashoffset: 0, duration: 3.7, repeat: -1, ease: "none" },
      );
      gsap.fromTo(
        ".circuit-pulse-2b",
        { strokeDashoffset: 348 },
        {
          strokeDashoffset: 0,
          duration: 3.2,
          delay: 0.7,
          repeat: -1,
          ease: "none",
        },
      );
      gsap.fromTo(
        ".circuit-pulse-2c",
        { strokeDashoffset: 226 },
        {
          strokeDashoffset: 0,
          duration: 2.6,
          delay: 1.4,
          repeat: -1,
          ease: "none",
        },
      );

      // Card 1 (/01): Smooth diagonal sweep & radial drift
      gsap.to(".card-1 .orb-primary", {
        keyframes: [
          {
            x: -70,
            y: 55,
            scale: 1.12,
            rotation: 90,
            duration: 1.5,
            ease: "sine.inOut",
          },
          {
            x: -20,
            y: 18,
            scale: 0.95,
            rotation: 180,
            duration: 1.4,
            ease: "sine.inOut",
          },
          {
            x: -80,
            y: 65,
            scale: 1.1,
            rotation: 270,
            duration: 1.5,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 360,
            duration: 1.4,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-highlight", {
        keyframes: [
          { x: -60, y: 48, scale: 1.14, duration: 1.25, ease: "sine.inOut" },
          { x: -24, y: 20, scale: 0.94, duration: 1.2, ease: "sine.inOut" },
          { x: -72, y: 58, scale: 1.12, duration: 1.25, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.2, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-accent", {
        keyframes: [
          { x: -68, y: 52, scale: 1.12, duration: 1.35, ease: "sine.inOut" },
          { x: -16, y: 36, scale: 0.96, duration: 1.3, ease: "sine.inOut" },
          { x: -60, y: 62, scale: 1.1, duration: 1.35, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.3, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-1 .orb-void", {
        keyframes: [
          { x: -54, y: 44, scale: 0.88, duration: 1.3, ease: "sine.inOut" },
          { x: -18, y: 14, scale: 1.12, duration: 1.3, ease: "sine.inOut" },
          { x: -64, y: 52, scale: 0.92, duration: 1.3, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.3, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      // Card 2 (/02): Smooth cross-axis glide & gentle scale pulse
      gsap.to(".card-2 .orb-primary", {
        keyframes: [
          {
            x: -80,
            y: 20,
            scale: 1.12,
            rotation: -120,
            duration: 1.45,
            ease: "sine.inOut",
          },
          {
            x: -20,
            y: 65,
            scale: 0.94,
            rotation: -210,
            duration: 1.45,
            ease: "sine.inOut",
          },
          {
            x: -68,
            y: 54,
            scale: 1.1,
            rotation: -300,
            duration: 1.45,
            ease: "sine.inOut",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: -360,
            duration: 1.35,
            ease: "sine.inOut",
          },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-highlight", {
        keyframes: [
          { x: -72, y: 16, scale: 0.9, duration: 1.2, ease: "sine.inOut" },
          { x: -18, y: 58, scale: 1.15, duration: 1.2, ease: "sine.inOut" },
          { x: -76, y: 50, scale: 0.95, duration: 1.2, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.15, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-accent", {
        keyframes: [
          { x: -18, y: 60, scale: 1.12, duration: 1.35, ease: "sine.inOut" },
          { x: -76, y: 22, scale: 0.92, duration: 1.35, ease: "sine.inOut" },
          { x: -50, y: 64, scale: 1.1, duration: 1.35, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.25, ease: "sine.inOut" },
        ],
        repeat: -1,
      });

      gsap.to(".card-2 .orb-void", {
        keyframes: [
          { x: -64, y: 24, scale: 1.12, duration: 1.3, ease: "sine.inOut" },
          { x: -18, y: 54, scale: 0.86, duration: 1.3, ease: "sine.inOut" },
          { x: -68, y: 58, scale: 1.08, duration: 1.3, ease: "sine.inOut" },
          { x: 0, y: 0, scale: 1, duration: 1.25, ease: "sine.inOut" },
        ],
        repeat: -1,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-12 px-4 sm:px-8 md:px-12 bg-[var(--bg-main)] text-[var(--text-main)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-start lg:items-stretch">
        {/* Box 1: Editorial Intro Column (Unchanged on lg; heading first on mobile) */}
        <div className="box contents lg:flex lg:flex-col lg:justify-between lg:gap-6 w-full lg:h-[70vh] py-2 lg:py-0">
          <div className="order-1 lg:order-none">
            <h3 className="text-xs tracking-tight font-mono text-[var(--text-secondary)] mb-3 sm:mb-4">
              Forward Deployed / Field Engineering
            </h3>
            <h1 className="font-instrument-serif text-3xl sm:text-4xl xl:text-5xl leading-[1.06] tracking-[0.03em] font-extralight text-[var(--text-main)]">
              <span className="text-[var(--accent-primary)]">Engineering </span>
              the experience behind every{" "}
              <span className="text-[var(--google-yellow)]">interaction</span>.
            </h1>
          </div>

          <p className="hidden lg:block text-[13px] leading-[1.45] text-[var(--text-secondary)] max-w-[175px]">
            Embedded with customers from discovery to scale
          </p>
        </div>

        <div className="group box order-2 lg:order-none relative isolate w-full aspect-[4/5] lg:aspect-auto h-[60vh] lg:h-[70vh] [container-type:inline-size]">
          <div className="absolute inset-0 overflow-hidden rounded-t-[20px] rounded-b-[50%] [border-bottom-left-radius:50%_50cqw] [border-bottom-right-radius:50%_50cqw]">
            <img
              className="h-full w-full object-cover object-center"
              src={me.src}
              alt="Forward deployed engineer portrait"
              loading="lazy"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </div>

          <div className="pointer-events-auto absolute md:bottom-3 md:-left-10 -bottom-2 -left-2 z-20">
            <CircularText text="LET's TALK • LET's TALK • LET's TALK • " />
          </div>
        </div>

        {/* Box 2 (/01): Hidden on mobile, visible on laptop */}
        <div className="group card-1 box hidden lg:flex relative isolate w-full lg:h-[70vh] rounded-[20px] [clip-path:inset(0_round_20px)] bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-light)]/30 p-5 sm:p-6 lg:p-4 flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          <div className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden [clip-path:inset(0_round_20px)]">
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(225deg, #f97316 0%, #b91c1c 22%, #6b1448 42%, var(--bg-secondary) 64%, var(--bg-secondary) 100%)",
              }}
            />

            <div
              className="orb-primary absolute top-[4%] right-[4%] h-[78%] w-[64%] rounded-full opacity-85 blur-[42px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 60% 35%, #7e22ce 0%, #580922 50%, transparent 78%)",
              }}
            />
            <div
              className="orb-highlight absolute top-[12%] right-[10%] h-[58%] w-[48%] rounded-full opacity-90 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 55% 40%, #ffedd5 0%, #fb923c 44%, transparent 74%)",
              }}
            />
            <div
              className="orb-accent absolute top-[22%] right-[18%] h-[52%] w-[44%] rounded-full opacity-80 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, #fecdd3 0%, #ef4444 48%, transparent 76%)",
              }}
            />

            <div
              className="orb-void absolute top-[34%] right-[30%] h-[46%] w-[38%] rounded-full opacity-80 blur-[32px] transform-gpu will-change-transform"
              style={{ backgroundColor: "var(--bg-main)" }}
            />

            <CircuitOverlay variant="warm" maskId="circuit-mask-01" />

            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            <div
              className="absolute inset-x-0 bottom-0 h-28 sm:h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <span className="relative z-10 text-xs font-mono tracking-wider text-white/80">
            /01
          </span>

          <div className="relative z-10 mt-auto">
            <h2 className="font-instrument-serif text-lg sm:text-xl lg:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-1.5 sm:mb-2.5">
              Diagnose on the ground
            </h2>
            <p className="text-xs sm:text-[12.5px] text-justify leading-[1.55] sm:leading-[1.6] text-[var(--text-secondary)]">
              Work directly with operators, data pipelines, and legacy systems
              to pinpoint bottlenecks, edge cases, and high-leverage workflows.
            </p>
          </div>
        </div>

        {/* Box 3 (/02): Hidden on mobile, visible on laptop */}
        <div className="group card-2 box hidden lg:flex relative isolate w-full lg:h-[70vh] rounded-[20px] [clip-path:inset(0_round_20px)] bg-[var(--bg-main)] text-[var(--text-main)] border border-[var(--border-light)]/30 p-5 sm:p-6 lg:p-4 flex-col justify-between overflow-hidden select-none transition-colors duration-300">
          <div className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden [clip-path:inset(0_round_20px)]">
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(225deg, #10b981 0%, #0284c7 24%, #003153 45%, var(--bg-main) 66%, var(--bg-main) 100%)",
              }}
            />

            <div
              className="orb-primary absolute top-[4%] right-[4%] h-[78%] w-[64%] rounded-full opacity-85 blur-[42px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 60% 35%, #7c3aed 0%, #003153 54%, transparent 78%)",
              }}
            />
            <div
              className="orb-highlight absolute top-[12%] right-[10%] h-[58%] w-[48%] rounded-full opacity-90 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 55% 40%, #d1fae5 0%, #10b981 44%, transparent 74%)",
              }}
            />
            <div
              className="orb-accent absolute top-[22%] right-[18%] h-[52%] w-[44%] rounded-full opacity-80 blur-[36px] transform-gpu will-change-transform"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, #bae6fd 0%, #3b82f6 48%, transparent 76%)",
              }}
            />

            <div
              className="orb-void absolute top-[34%] right-[30%] h-[46%] w-[38%] rounded-full opacity-80 blur-[32px] transform-gpu will-change-transform"
              style={{ backgroundColor: "var(--bg-main)" }}
            />

            <CircuitOverlay variant="cool" maskId="circuit-mask-02" />

            <div
              className="absolute inset-0 transition-all duration-300"
              style={{
                background:
                  "radial-gradient(circle at 12% 88%, var(--bg-main) 0%, var(--bg-main) 34%, color-mix(in srgb, var(--bg-main) 72%, transparent) 52%, transparent 74%)",
              }}
            />

            <div
              className="absolute inset-x-0 bottom-0 h-28 sm:h-32 transition-all duration-300"
              style={{
                background:
                  "linear-gradient(to top, color-mix(in srgb, var(--bg-main) 92%, transparent) 0%, transparent 100%)",
              }}
            />
          </div>

          <span className="relative z-10 text-xs font-mono tracking-wider text-white/80">
            /02
          </span>

          <div className="relative z-10 mt-auto">
            <h2 className="font-instrument-serif text-lg sm:text-xl lg:text-[23px] font-medium leading-[1.2] text-[var(--text-main)] mb-1.5 sm:mb-2.5">
              Ship resilient systems that stick
            </h2>
            <p className="text-xs sm:text-[12.5px] text-justify leading-[1.55] sm:leading-[1.6] text-[var(--text-secondary)]">
              Build custom integrations, automation, and observability with
              clear runbooks so teams run reliably and core product learnings
              feed back upstream.
            </p>
          </div>
        </div>

        {/* Mobile-only Texts Below Image */}
        <div className="lg:hidden order-3 md:col-span-2 flex flex-col gap-5 pt-1">
          <p className="text-[13px] leading-[1.45] text-[var(--text-secondary)]">
            Embedded with customers from discovery to scale
          </p>

          <div className="border-t border-[var(--border-light)]/30 pt-4">
            <span className="block text-[11px] font-mono tracking-wider text-[var(--accent-primary)] mb-1">
              /01
            </span>
            <h2 className="font-instrument-serif text-xl font-medium leading-[1.2] text-[var(--text-main)] mb-1.5">
              Diagnose on the ground
            </h2>
            <p className="text-xs leading-[1.6] text-[var(--text-secondary)]">
              Work directly with operators, data pipelines, and legacy systems
              to pinpoint bottlenecks, edge cases, and high-leverage workflows.
            </p>
          </div>

          <div className="border-t border-[var(--border-light)]/30 pt-4">
            <span className="block text-[11px] font-mono tracking-wider text-[var(--google-yellow)] mb-1">
              /02
            </span>
            <h2 className="font-instrument-serif text-xl font-medium leading-[1.2] text-[var(--text-main)] mb-1.5">
              Ship resilient systems that stick
            </h2>
            <p className="text-xs leading-[1.6] text-[var(--text-secondary)]">
              Build custom integrations, automation, and observability with
              clear runbooks so teams run reliably and core product learnings
              feed back upstream.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutBanner;
