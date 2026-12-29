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
- Exact pixel constants synced mathematically with Buddy's Three.js camera
- (`fov = 34`, `z = 5.45`, `radius = 1` => sphere occupies 60.0% of canvas).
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
- Continuous single-take preloader shown on every reload.
- 1. Smoothly types a friendly welcome message on a clean minimal card.
- 2. On Enter: shows brief plain-English status updates, then morphs the card directly
-    into the EXACT pixel center & diameter of the real 3D Buddy sphere.
- 3. Cross-fades seamlessly into Buddy (`intro-flight`), who starts speaking ONCE
-    while smoothly moving right and fading out the preloader backdrop to reveal the site.
 */
export default function BuddyPreloader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<
    "typing" | "ready" | "booting" | "morph" | "handoff" | "done"
  >("typing");
  const [bootSoundOn, setBootSoundOn] = useState(true);
  const [soundChoice, setSoundChoice] = useState<BuddySoundPreference>("on");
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

    // 1. Morph card smoothly into the EXACT pixel circle matching Buddy
    const morphTimer = window.setTimeout(() => {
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
      className={`fixed inset-0 z-[120] select-none overflow-hidden ${
        stage === "handoff" ? "pointer-events-none" : ""
      }`}
    >
      {/* Clean solid backdrop faded smoothly by BuddyGuide's flight progress */}
      <div
        data-buddy-preloader-backdrop=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[var(--bg-secondary)]"
        style={{ opacity: 1, willChange: "opacity" }}
      >
        <div
          className="absolute inset-0 opacity-40 dark:opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--text-muted) 40%, transparent) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
            maskImage:
              "radial-gradient(circle at center, black 25%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(circle at center, black 25%, transparent 72%)",
          }}
        />
      </div>

      {/* Exact screen-center anchor (matches Buddy's center coordinates down to 0.5px) */}
      <div className="pointer-events-none fixed left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{
            width: isMorphOrHandoff ? cardTarget.circleBox : cardTarget.cardW,
            height: isMorphOrHandoff ? cardTarget.circleBox : cardTarget.cardH,
            borderRadius: isMorphOrHandoff ? 9999 : 28,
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
                  : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
          }
          className={`relative overflow-hidden border border-[var(--border-light)] bg-[var(--bg-main)] shadow-[0_18px_40px_-24px_rgba(15,23,42,0.18)] will-change-[width,height,border-radius,opacity] ${
            showControls ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {/* Card content */}
          <motion.div
            initial={false}
            animate={{
              opacity: isMorphOrHandoff ? 0 : 1,
              scale: isMorphOrHandoff ? 0.96 : 1,
            }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            className="relative z-10 flex h-full w-full flex-col justify-between p-6 sm:p-7 pb-4 sm:pb-5"
          >
            <div className="text-[var(--text-main)]">
              {/* macOS window dots */}
              <div className="mb-5 flex items-center gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              </div>

              {/* Eyebrow */}
              <p
                aria-label={EYEBROW_TEXT}
                className="text-[12px] font-medium tracking-wide text-[var(--text-muted)]"
              >
                <SmoothTypedText segment={eyebrowSegment} />
              </p>

              {/* Headline */}
              <h2
                aria-label={HEADLINE_TEXT}
                className="text-[20px] font-medium font-heading tracking-tight text-[var(--text-main)]"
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
                            line.tone === "muted"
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

            {/* Clean flat action pill */}
            <motion.div
              initial={false}
              animate={showHint ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
              }
              className={`flex items-center justify-between gap-2.5 rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)] pl-3.5 pr-1.5 py-1.5 text-[var(--text-main)] ${
                showHint ? "" : "pointer-events-none"
              }`}
            >
              <span className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] text-[var(--text-muted)]">
                <span>Press</span>
                <kbd className="inline-flex items-center gap-1 rounded-full border border-[var(--border-light)] bg-[var(--bg-main)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)]">
                  Return
                  <CornerDownLeft className="h-3 w-3" />
                </kbd>
                <span className="hidden sm:inline">to begin</span>
              </span>

              <button
                type="button"
                onClick={handleRun}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[var(--text-main)] px-3.5 py-1.5 text-[11.5px] font-semibold text-[var(--bg-main)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]"
              >
                <span>Enter</span>
                <CornerDownLeft className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Sound permission pill + helper note */}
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
          className="fixed bottom-3.5 left-1/2 z-[125] flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[var(--border-light)] bg-[var(--bg-main)] px-1.5 py-1 text-[12.5px] shadow-sm"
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
          className="fixed bottom-5 right-5 sm:right-8 z-[125] hidden cursor-pointer text-[12px] text-[var(--text-muted)] underline-offset-4 transition-colors hover:text-[var(--text-main)] hover:underline sm:inline-block"
        >
          Skip intro
        </button>
      </motion.div>
    </div>
  );
}
