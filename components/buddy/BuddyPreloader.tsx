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
import MetallicCardCanvas from "./MetallicCardCanvas";
import { stopInworldSpeech, unlockInworldAudio } from "@/lib/inworldTtsClient";

const COMMAND_TEXT = "npx start @paulhere";

/**
 * Exact pixel constants synced mathematically with Buddy's Three.js camera
 * (`fov = 34`, `z = 5.45`, `radius = 1` => sphere occupies 60.0% of canvas).
 * `MetallicCardCanvas` draws its morphed circle at radius `0.46` (92% diameter).
 */
export function getIntroBuddyMetrics(vw: number) {
  const isMobile = vw < 768;
  const buddyDiameterPx = isMobile ? 116 : 136;
  const canvasBoxPx = buddyDiameterPx / 0.92; // exact shader box so circle === buddyDiameterPx
  const buddyScale = buddyDiameterPx / (148 * 0.6); // exact 3D scale inside BASE_CANVAS_PX = 148
  return { isMobile, buddyDiameterPx, canvasBoxPx, buddyScale };
}

const BOOT_LINES = (soundOn: boolean) => [
  { label: "buddy", detail: "waking liquid-chrome guide", tone: "ok" as const },
  {
    label: "voice",
    detail: soundOn
      ? "arthur enabled · synced captions"
      : "muted · captions only",
    tone: soundOn ? ("ok" as const) : ("muted" as const),
  },
  { label: "sync", detail: "hero timeline standing by", tone: "ok" as const },
  { label: "ready", detail: "paul-here.vercel.app", tone: "accent" as const },
];

function clearPreloaderAttr() {
  if (typeof document !== "undefined") {
    document.documentElement.removeAttribute("data-buddy-preloader");
  }
}

/**
 * Continuous single-take MetallicPaint preloader shown on every reload.
 * 1. Auto-types `npx start @paulhere` on a liquid-chrome squircle card matching Buddy.
 * 2. On Enter: plays brief boot output, then morphs the metallic card directly into
 *    the EXACT pixel center & diameter of the real 3D Buddy sphere.
 * 3. Cross-fades seamlessly into Buddy (`intro-flight`), who starts speaking ONCE
 *    while smoothly moving right and fading out the preloader backdrop to reveal the site.
 */
export default function BuddyPreloader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<
    "typing" | "ready" | "booting" | "morph" | "handoff" | "done"
  >("typing");
  const [typedCount, setTypedCount] = useState(0);
  const [bootCount, setBootCount] = useState(0);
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
      const { canvasBoxPx } = getIntroBuddyMetrics(vw);
      const cardW = Math.min(392, vw - 36);
      const cardH = Math.round(cardW * 0.94);
      setCardTarget({ cardW, cardH, circleBox: canvasBoxPx });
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

  // Auto-type `npx start @paulhere`
  useEffect(() => {
    if (!visible || stage !== "typing") return;

    if (reduceMotion) {
      const id = window.setTimeout(() => {
        setTypedCount(COMMAND_TEXT.length);
        setStage("ready");
      }, 60);
      timersRef.current.push(id);
      return;
    }

    if (typedCount < COMMAND_TEXT.length) {
      const id = window.setTimeout(
        () => setTypedCount((c) => c + 1),
        32 + Math.random() * 22,
      );
      timersRef.current.push(id);
    } else {
      const id = window.setTimeout(() => setStage("ready"), 180);
      timersRef.current.push(id);
    }
  }, [reduceMotion, stage, typedCount, visible]);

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
    setTypedCount(COMMAND_TEXT.length);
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

    setStage("booting");
    setBootCount(0);

    const lines = BOOT_LINES(chosenPref === "on");
    lines.forEach((_, idx) => {
      const t = window.setTimeout(
        () => {
          setBootCount(idx + 1);
        },
        95 + idx * 125,
      );
      timersRef.current.push(t);
    });

    const bootEndMs = 95 + lines.length * 125 + 200;

    // 1. Morph metallic card smoothly into the EXACT pixel circle matching Buddy
    const morphTimer = window.setTimeout(() => {
      setTilt({ x: 0, y: 0 });
      setStage("morph");
      updateBuddyState({ preloaderPhase: "morph" });
    }, bootEndMs);
    timersRef.current.push(morphTimer);

    // 2. Seamless pixel-matched crossfade into real 3D Buddy + immediate speech & continuous glide
    const handoffTimer = window.setTimeout(() => {
      setStage("handoff");
      updateBuddyState({
        preloaderPhase: "intro-flight",
        preloaderLine: PRELOADER_INTRO_LINE,
        revealProgress: 0,
      });
    }, bootEndMs + 520);
    timersRef.current.push(handoffTimer);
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

  const bootLines = BOOT_LINES(soundChoice === "on");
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
        className="pointer-events-none absolute inset-0 bg-[var(--bg-main)]"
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
      </div>

      {/* Exact screen-center anchor (matches Buddy's center coordinates down to 0.5px) */}
      <div className="pointer-events-none fixed left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{
            width: isMorphOrHandoff ? cardTarget.circleBox : cardTarget.cardW,
            height: isMorphOrHandoff ? cardTarget.circleBox : cardTarget.cardH,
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
                      opacity: { duration: 0.2 },
                    }
                  : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
          }
          className={`relative will-change-[width,height,opacity] ${
            showControls ? "pointer-events-auto" : "pointer-events-none"
          }`}
          style={{
            transform: isMorphOrHandoff
              ? undefined
              : `perspective(950px) rotateX(${(-tilt.y * 4).toFixed(2)}deg) rotateY(${(tilt.x * 5).toFixed(2)}deg)`,
            transition: isMorphOrHandoff
              ? undefined
              : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {/* WebGL2 MetallicPaint shader canvas — exact same chrome material as Buddy */}
          <div className="pointer-events-none absolute inset-0 drop-shadow-[0_24px_56px_rgba(15,23,42,0.28)]">
            <MetallicCardCanvas
              morph={isMorphOrHandoff ? 1 : 0}
              tiltX={tilt.x}
              tiltY={tilt.y}
            />
          </div>

          {/* Terminal overlay — fades cleanly out before morph begins */}
          <motion.div
            initial={false}
            animate={{
              opacity: isMorphOrHandoff ? 0 : 1,
              scale: isMorphOrHandoff ? 0.94 : 1,
            }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
            className="relative z-10 flex h-full w-full flex-col justify-between p-9 sm:p-11"
          >
            <div className="font-[var(--font-geist-mono)] text-[11.5px] sm:text-[12.5px] leading-[1.68] text-white mix-blend-difference">
              <div
                className="mb-4 flex items-center gap-1.5"
                aria-hidden="true"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-white/55" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/38" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/24" />
              </div>

              <p className="text-white/75">paul@portfolio ~ zsh</p>
              <p className="text-white/75"># meet buddy — best with sound on</p>

              <p className="mt-1 flex items-center text-white font-medium">
                <span className="mr-1.5 text-white/70">~ $</span>
                <span>{COMMAND_TEXT.slice(0, typedCount)}</span>
                {stage !== "booting" && (
                  <span
                    aria-hidden="true"
                    className="ml-0.5 inline-block h-[14px] w-[7px] bg-white animate-pulse"
                  />
                )}
              </p>

              {showBoot && (
                <div
                  className="mt-4 space-y-1.5 text-[10.5px] sm:text-[11px]"
                  aria-live="polite"
                >
                  {bootLines.slice(0, bootCount).map((line) => (
                    <motion.p
                      key={line.label}
                      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className="flex items-center gap-2"
                    >
                      <span>{line.tone === "accent" ? "➜" : "✔"}</span>
                      <span className="w-11 shrink-0 text-white/75">
                        {line.label}
                      </span>
                      <span className="truncate">{line.detail}</span>
                    </motion.p>
                  ))}
                </div>
              )}
            </div>
            {/* Place it at teh very bottom of teh card  */}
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
              className={`flex items-center justify-between gap-2.5 rounded-full border border-black/10 bg-white/40 px-3 py-2 text-[#161615] backdrop-blur-md shadow-sm ${
                showHint ? "" : "pointer-events-none"
              }`}
            >
              <span className="flex items-center gap-1.5 text-[11px] sm:text-[11.5px] text-[#52525b]">
                <span>Press</span>
                <kbd className="inline-flex items-center gap-1 rounded-md border border-black/10 bg-[#f4f4f5] px-1.5 py-0.5 font-[var(--font-geist-mono)] text-[10.5px] font-medium text-[#18181b]">
                  return
                  <CornerDownLeft className="h-3 w-3" />
                </kbd>
                <span className="hidden sm:inline">to run</span>
              </span>

              <button
                type="button"
                onClick={handleRun}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-black/15 bg-gradient-to-b from-white via-[#e5e7eb] to-[#cbd5e1] px-3.5 py-1.5 text-[11.5px] font-semibold text-[#111827] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(15,23,42,0.18)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]"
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
        <p className="fixed bottom-[60px] left-1/2 z-[125] w-full max-w-xs -translate-x-1/2 text-center text-[12px] text-[var(--text-muted)]">
          Choose sound below, then press Enter to meet Buddy.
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
