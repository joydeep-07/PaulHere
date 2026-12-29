"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CornerDownLeft, Volume2, VolumeX } from "lucide-react";
import {
  getSavedSoundPreference,
  saveSoundPreference,
  type BuddySoundPreference,
} from "./buddyPreferences";
import { updateBuddyState } from "./buddyStore";
import { PRELOADER_INTRO_LINE } from "./buddyConfig";
import { stopInworldSpeech, unlockInworldAudio } from "@/lib/inworldTtsClient";
import {
  DEFAULT_TYPEWRITER_FEATHER,
  sliceTextWithFeather,
  type TypewriterSegment,
  useTypewriter,
} from "@/hooks/useTypewriter";

const EYEBROW_TEXT = "Meet Buddy, your personal guide";
const HEADLINE_TEXT = "Welcome to Paul's portfolio";
const BODY_TEXT =
  "Best experienced with sound on. Press Enter whenever you're ready to step inside.";

const INTRO_TOTAL_CHARS =
  EYEBROW_TEXT.length + HEADLINE_TEXT.length + BODY_TEXT.length;

const INTRO_CHARS_PER_SECOND = 82;
const BOOT_CHARS_PER_SECOND = 110;

function SmoothTypedText({ segment }: { segment: TypewriterSegment }) {
  return (
    <>
      {segment.solid}
      {segment.fading.map((item) => (
        <span key={item.index} style={{ opacity: item.opacity }}>
          {item.char}
        </span>
      ))}
      {segment.hidden && (
        <span aria-hidden="true" style={{ opacity: 0 }}>
          {segment.hidden}
        </span>
      )}
    </>
  );
}

/**
 * Exact pixel constants synced mathematically with Buddy's Three.js camera
 * (`fov = 34`, `z = 5.45`, `radius = 1` => sphere occupies 60.0% of canvas).
 */
export function getIntroBuddyMetrics(vw: number) {
  const isMobile = vw < 768;
  const buddyDiameterPx = isMobile ? 116 : 136;
  const buddyScale = buddyDiameterPx / (148 * 0.6); // exact 3D scale inside BASE_CANVAS_PX = 148
  return { isMobile, buddyDiameterPx, buddyScale };
}

const BOOT_LINES = (soundOn: boolean) => [
  {
    label: "Guide",
    detail: "Waking up Buddy, your AI guide",
    tone: "ok" as const,
  },
  {
    label: "Audio",
    detail: soundOn
      ? "Voice enabled with synced captions"
      : "Muted · captions only",
    tone: soundOn ? ("ok" as const) : ("muted" as const),
  },
  { label: "Stage", detail: "Preparing the experience", tone: "ok" as const },
  {
    label: "Ready",
    detail: "Opening paul-here.vercel.app",
    tone: "accent" as const,
  },
];

function clearPreloaderAttr() {
  if (typeof document !== "undefined") {
    document.documentElement.removeAttribute("data-buddy-preloader");
  }
}

/**
 * Continuous single-take glass preloader shown on every reload.
 * 1. Smoothly types a friendly welcome message on a liquid-glass card matching Buddy.
 * 2. On Enter: shows brief plain-English status updates, then morphs the card directly
 *    into the EXACT pixel center & diameter of the real 3D Buddy sphere.
 * 3. Cross-fades seamlessly into Buddy (`intro-flight`), who starts speaking ONCE
 *    while smoothly moving right and fading out the preloader backdrop to reveal the site.
 */
export default function BuddyPreloader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<
    "typing" | "ready" | "booting" | "morph" | "handoff" | "done"
  >("typing");
  const [bootSoundOn, setBootSoundOn] = useState(true);
  const [soundChoice, setSoundChoice] = useState<BuddySoundPreference>("on");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [cardTarget, setCardTarget] = useState({
    cardW: 392,
    cardH: 372,
    circleBox: 148,
  });
  const finishedRef = useRef(false);
  const soundChoiceRef = useRef<BuddySoundPreference>("on");
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    soundChoiceRef.current = soundChoice;
  }, [soundChoice]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Measure viewport-safe dimensions & initialize preloader on EVERY reload
  useEffect(() => {
    const saved = getSavedSoundPreference();
    const initialPref: BuddySoundPreference = saved ?? "on";
    soundChoiceRef.current = initialPref;

    const computeSizes = () => {
      const vw = window.innerWidth;
      const { buddyDiameterPx } = getIntroBuddyMetrics(vw);
      const cardW = Math.min(392, vw - 36);
      const cardH = Math.round(cardW * 0.92);
      setCardTarget({ cardW, cardH, circleBox: buddyDiameterPx });
    };

    updateBuddyState({
      voiceEnabled: initialPref === "on",
      preloaderActive: true,
      preloaderPhase: "card",
      preloaderLine: null,
      preloaderDone: false,
      heroRevealStarted: false,
      heroIntroReady: false,
    });
    document.documentElement.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      computeSizes();
      setSoundChoice(initialPref);
      setVisible(true);
      clearPreloaderAttr();
    });

    window.addEventListener("resize", computeSizes);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", computeSizes);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const handleIntroTypingComplete = useCallback(() => {
    setStage((current) => (current === "typing" ? "ready" : current));
  }, []);

  const handleBootTypingComplete = useCallback(() => {
    if (finishedRef.current) return;

    // 1. Morph glass card smoothly into the EXACT pixel circle matching Buddy
    const morphTimer = window.setTimeout(() => {
      setTilt({ x: 0, y: 0 });
      setStage("morph");
      updateBuddyState({ preloaderPhase: "morph" });
    }, 220);
    timersRef.current.push(morphTimer);

    // 2. Seamless pixel-matched crossfade into real 3D Buddy + immediate speech & continuous glide
    const handoffTimer = window.setTimeout(() => {
      setStage("handoff");
      updateBuddyState({
        preloaderPhase: "intro-flight",
        preloaderLine: PRELOADER_INTRO_LINE,
        revealProgress: 0,
      });
    }, 220 + 520);
    timersRef.current.push(handoffTimer);
  }, []);

  // Move straight to "ready" when reduced motion is enabled
  useEffect(() => {
    if (!visible || stage !== "typing" || !reduceMotion) return;

    const id = window.setTimeout(() => setStage("ready"), 60);
    timersRef.current.push(id);
  }, [reduceMotion, stage, visible]);

  const introRevealedProgress = useTypewriter({
    totalChars: INTRO_TOTAL_CHARS,
    resetKey: "preloader-intro",
    animate: visible && stage === "typing" && !reduceMotion,
    charsPerSecond: INTRO_CHARS_PER_SECOND,
    featherChars: DEFAULT_TYPEWRITER_FEATHER,
    onComplete: handleIntroTypingComplete,
  });

  const bootLines = BOOT_LINES(bootSoundOn);
  const bootTotalChars = bootLines.reduce(
    (sum, line) => sum + line.label.length + line.detail.length,
    0,
  );
  const bootRevealedProgress = useTypewriter({
    totalChars: bootTotalChars,
    resetKey: "preloader-boot",
    animate: visible && stage === "booting" && !reduceMotion,
    charsPerSecond: BOOT_CHARS_PER_SECOND,
    featherChars: DEFAULT_TYPEWRITER_FEATHER,
    onComplete: handleBootTypingComplete,
  });

  const finishPreloader = useCallback(
    (skipImmediate = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      clearAllTimers();
      document.documentElement.style.overflow = "";

      if (skipImmediate) {
        stopInworldSpeech();
        const pref = soundChoiceRef.current;
        saveSoundPreference(pref);
        updateBuddyState({
          voiceEnabled: pref === "on",
          preloaderActive: false,
          preloaderPhase: "done",
          preloaderLine: null,
          preloaderDone: true,
          heroRevealStarted: true,
          heroIntroReady: true,
          isTalking: false,
        });
      }

      setStage("done");
      setVisible(false);
    },
    [clearAllTimers],
  );

  // Listen for BuddyGuide completing the continuous single-take intro flight
  useEffect(() => {
    const onFlightDone = () => finishPreloader(false);
    window.addEventListener("buddy:preloader-flight-done", onFlightDone);
    return () => {
      window.removeEventListener("buddy:preloader-flight-done", onFlightDone);
    };
  }, [finishPreloader]);

  const handleRun = useCallback(() => {
    if (
      stage === "booting" ||
      stage === "morph" ||
      stage === "handoff" ||
      stage === "done" ||
      finishedRef.current
    ) {
      return;
    }

    clearAllTimers();
    const chosenPref = soundChoiceRef.current;
    saveSoundPreference(chosenPref);
    updateBuddyState({ voiceEnabled: chosenPref === "on" });

    if (chosenPref === "on") {
      unlockInworldAudio();
    }

    if (reduceMotion) {
      setStage("handoff");
      updateBuddyState({
        preloaderPhase: "intro-flight",
        preloaderLine: PRELOADER_INTRO_LINE,
        revealProgress: 0,
      });
      return;
    }

    setBootSoundOn(chosenPref === "on");
    setStage("booting");
  }, [clearAllTimers, reduceMotion, stage]);

  // Keyboard support: Enter starts the continuous sequence; Escape skips cleanly
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleRun();
      } else if (e.key === "Escape") {
        e.preventDefault();
        finishPreloader(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishPreloader, handleRun, visible]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || stage === "morph" || stage === "handoff") return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setTilt({ x: nx, y: ny });
  };

  if (!visible) return null;

  const introCursor = { remaining: introRevealedProgress };
  const eyebrowSegment = sliceTextWithFeather(EYEBROW_TEXT, introCursor);
  const headlineSegment = sliceTextWithFeather(HEADLINE_TEXT, introCursor);
  const bodySegment = sliceTextWithFeather(BODY_TEXT, introCursor);
  const bootCursor = { remaining: bootRevealedProgress };

  const showHint = stage === "ready";
  const showBoot = stage === "booting";
  const isMorphOrHandoff = stage === "morph" || stage === "handoff";
  const showControls =
    stage === "typing" || stage === "ready" || stage === "booting";

  return (
    <div
      data-buddy-preloader-overlay=""
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Joydeep Paul's portfolio"
      onPointerMove={handlePointerMove}
      className={`fixed inset-0 z-[120] select-none overflow-hidden ${
        stage === "handoff" ? "pointer-events-none" : ""
      }`}
    >
      {/* Solid backdrop layer faded smoothly at 60fps directly by BuddyGuide's flight progress */}
      <div
        data-buddy-preloader-backdrop=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[var(--bg-secondary)]"
        style={{ opacity: 1, willChange: "opacity" }}
      >
        <div
          className="absolute inset-0 opacity-45 dark:opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--text-muted) 45%, transparent) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            maskImage:
              "radial-gradient(circle at center, black 25%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(circle at center, black 25%, transparent 72%)",
          }}
        />
        {/* Soft ambient light pools behind the liquid glass card for authentic refraction */}
        <div
          className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-[68%] -translate-y-[62%] rounded-full blur-[78px] opacity-38 dark:opacity-26"
          style={{
            background:
              "radial-gradient(circle, rgba(66,133,244,0.45), transparent 68%)",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-[30%] -translate-y-[30%] rounded-full blur-[76px] opacity-34 dark:opacity-22"
          style={{
            background:
              "radial-gradient(circle, rgba(52,168,83,0.4), transparent 70%)",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 h-[220px] w-[260px] -translate-x-[48%] -translate-y-[10%] rounded-full blur-[68px] opacity-28 dark:opacity-18"
          style={{
            background:
              "radial-gradient(circle, rgba(251,188,5,0.34), transparent 72%)",
          }}
        />
      </div>

      {/* Exact screen-center anchor (matches Buddy's center coordinates down to 0.5px) */}
      <div className="pointer-events-none fixed left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{
            width: isMorphOrHandoff ? cardTarget.circleBox : cardTarget.cardW,
            height: isMorphOrHandoff ? cardTarget.circleBox : cardTarget.cardH,
            borderRadius: isMorphOrHandoff ? 9999 : 34,
            opacity: stage === "handoff" ? 0 : 1,
            scale: 1,
          }}
          transition={
            reduceMotion
              ? { duration: 0.08 }
              : stage === "handoff"
                ? { opacity: { duration: 0.22, ease: "easeOut" } }
                : stage === "morph"
                  ? {
                      width: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
                      height: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
                      borderRadius: {
                        duration: 0.52,
                        ease: [0.22, 1, 0.36, 1],
                      },
                      opacity: { duration: 0.2 },
                    }
                  : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
          }
          className={`relative overflow-hidden border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[180%] ring-1 ring-black/[0.06] dark:border-white/[0.22] dark:bg-white/[0.07] dark:ring-white/[0.06] will-change-[width,height,border-radius,opacity] ${
            showControls ? "pointer-events-auto" : "pointer-events-none"
          }`}
          style={{
            boxShadow:
              "inset 0 1.5px 0 rgba(255,255,255,0.92), inset 0 -1px 0 rgba(255,255,255,0.35), inset 0 0 32px rgba(255,255,255,0.32), 0 28px 64px -24px rgba(15,23,42,0.22), 0 8px 22px -12px rgba(15,23,42,0.1)",
            transform: isMorphOrHandoff
              ? undefined
              : `perspective(950px) rotateX(${(-tilt.y * 4).toFixed(2)}deg) rotateY(${(tilt.x * 5).toFixed(2)}deg)`,
            transition: isMorphOrHandoff
              ? undefined
              : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* Tilt-reactive liquid glass specular sheen layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `
                radial-gradient(62% 48% at ${28 + tilt.x * 16}% ${18 + tilt.y * 12}%, rgba(255,255,255,0.68), rgba(255,255,255,0.12) 45%, transparent 72%),
                linear-gradient(${132 + tilt.x * 12}deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.04) 44%, rgba(255,255,255,0.2) 86%, rgba(255,255,255,0.02) 100%)
              `,
              opacity: isMorphOrHandoff ? 0.55 : 0.85,
              transition: "opacity 320ms ease",
            }}
          />

          {/* Subtle inner bottom edge refraction tint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
            style={{
              background:
                "linear-gradient(to top, rgba(255,255,255,0.24), transparent)",
            }}
          />

          {/* Card content floating directly above the liquid glass */}
          <motion.div
            initial={false}
            animate={{
              opacity: isMorphOrHandoff ? 0 : 1,
              scale: isMorphOrHandoff ? 0.94 : 1,
            }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            className="relative z-10 flex h-full w-full flex-col justify-between p-6 sm:p-7 pb-4 sm:pb-5"
          >
            <div className="text-[var(--text-main)]">
              {/* macOS window dots */}
              <div className="mb-5 flex items-center gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.14)]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.14)]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.14)]" />
              </div>

              {/* Eyebrow in plain English using smooth feathered typewriter */}
              <p
                aria-label={EYEBROW_TEXT}
                className="text-[12px] font-medium tracking-wide text-[var(--text-muted)]"
              >
                <SmoothTypedText segment={eyebrowSegment} />
              </p>

              {/* Headline using the same smooth feathered typewriter */}
              <h2
                aria-label={HEADLINE_TEXT}
                className="text-[20px] font-medium font-heading tracking-tight text-[var(--text-main)]/90"
              >
                <SmoothTypedText segment={headlineSegment} />
              </h2>

              <p
                aria-label={BODY_TEXT}
                className="mt-2.5 text-[12.5px] leading-relaxed text-[var(--text-muted)]"
              >
                <SmoothTypedText segment={bodySegment} />
              </p>

              {showBoot && (
                <div
                  className="mt-5 space-y-2 text-[12px] sm:text-[12.5px]"
                  aria-live="polite"
                >
                  {bootLines.map((line) => {
                    const iconOpacity = Math.min(
                      1,
                      Math.max(
                        0,
                        bootCursor.remaining / DEFAULT_TYPEWRITER_FEATHER,
                      ),
                    );
                    const labelSegment = sliceTextWithFeather(
                      line.label,
                      bootCursor,
                    );
                    const detailSegment = sliceTextWithFeather(
                      line.detail,
                      bootCursor,
                    );

                    return (
                      <p
                        key={line.label}
                        aria-label={`${line.label}: ${line.detail}`}
                        className="flex items-center gap-2.5"
                      >
                        <span
                          aria-hidden="true"
                          style={{ opacity: iconOpacity }}
                          className={
                            line.tone === "accent"
                              ? "text-[var(--google-green)]"
                              : line.tone === "muted"
                                ? "text-[var(--text-muted)]"
                                : "text-[var(--google-green)]"
                          }
                        >
                          {line.tone === "accent" ? "➜" : "✔"}
                        </span>
                        <span className="w-12 shrink-0 font-medium text-[var(--text-muted)]">
                          <SmoothTypedText segment={labelSegment} />
                        </span>
                        <span className="truncate text-[var(--text-main)]">
                          <SmoothTypedText segment={detailSegment} />
                        </span>
                      </p>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action pill anchored neatly at the bottom of the liquid glass card */}
            <motion.div
              initial={false}
              animate={
                showHint
                  ? { opacity: 1, y: 0, filter: "blur(0px)" }
                  : { opacity: 0, y: 8, filter: "blur(4px)" }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
              }
              className={`flex items-center justify-between gap-2.5 rounded-full border border-white/75 bg-white/60 pl-3.5 pr-1.5 py-1.5 text-[var(--text-main)] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_-6px_rgba(15,23,42,0.16)] dark:border-white/15 dark:bg-white/10 ${
                showHint ? "" : "pointer-events-none"
              }`}
            >
              <span className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] text-[var(--text-muted)]">
                <span>Press</span>
                <kbd className="inline-flex items-center gap-1 rounded-full border border-[var(--border-light)]/80 bg-[var(--bg-main)]/80 px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)]">
                  Return
                  <CornerDownLeft className="h-3 w-3" />
                </kbd>
                <span className="hidden sm:inline">to begin</span>
              </span>

              <button
                type="button"
                onClick={handleRun}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--text-main)] px-3.5 py-1.5 text-[11.5px] font-semibold text-[var(--bg-main)] shadow-sm transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]"
              >
                <span>Enter</span>
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Sound permission pill + helper note (fade out cleanly as card morphs) */}
      <motion.div
        initial={false}
        animate={{
          opacity: showControls ? 1 : 0,
          y: showControls ? 0 : 10,
        }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
        className={showControls ? "" : "pointer-events-none"}
      >
        <p className="fixed bottom-[60px] left-1/2 z-[125] w-full max-w-sm -translate-x-1/2 text-center text-[12px] text-[var(--text-muted)]">
          Choose your sound setting below, then press Enter to meet Buddy.
        </p>

        <div
          role="group"
          aria-label="Sound preference"
          style={{ borderRadius: 9999 }}
          className="fixed bottom-3.5 left-1/2 z-[125] flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[var(--border-light)]/90 bg-[var(--bg-main)]/90 px-1.5 py-1 text-[12.5px] shadow-[0_10px_28px_-12px_rgba(0,0,0,0.22)] backdrop-blur-xl"
        >
          <span className="flex items-center gap-1.5 pl-2.5 pr-1 text-[var(--text-muted)]">
            {soundChoice === "on" ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--google-green)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span>Sound</span>
          </span>

          <button
            type="button"
            aria-pressed={soundChoice === "on"}
            onClick={() => {
              setSoundChoice("on");
              soundChoiceRef.current = "on";
              saveSoundPreference("on");
              unlockInworldAudio();
            }}
            className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors duration-200 ${
              soundChoice === "on"
                ? "bg-[var(--text-main)] text-[var(--bg-main)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            On
          </button>

          <button
            type="button"
            aria-pressed={soundChoice === "off"}
            onClick={() => {
              setSoundChoice("off");
              soundChoiceRef.current = "off";
              saveSoundPreference("off");
            }}
            className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors duration-200 ${
              soundChoice === "off"
                ? "bg-[var(--text-main)] text-[var(--bg-main)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Off
          </button>
        </div>

        <button
          type="button"
          onClick={() => finishPreloader(true)}
          className="fixed bottom-5 right-5 sm:right-8 z-[125] cursor-pointer text-[12px] text-[var(--text-muted)] underline-offset-4 transition-colors hover:text-[var(--text-main)] hover:underline hidden sm:inline-block"
        >
          Skip intro
        </button>
      </motion.div>
    </div>
  );
}
