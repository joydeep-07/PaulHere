"use client";

import { getBuddySnapshot, updateBuddyState } from "@/components/buddy/buddyStore";
import {
  isVoiceLimitPersisted,
  saveSoundPreference,
  saveVoiceLimitState,
} from "@/components/buddy/buddyPreferences";

/**
 * Shared singleton Inworld TTS HTTP-streaming client for Buddy (voice: Arthur).
 *
 * - Reads NDJSON chunks from `/api/tts` (`{ result: { audioContent: "<base64-mp3>" } }`).
 * - Starts gapless Web Audio MP3 playback as soon as the first chunk arrives.
 * - Falls back seamlessly to combined-Blob `<audio>` playback if a chunk cannot be
 *   individually decoded in a given browser.
 * - Strict singleton lock: starting a new line or calling `stopInworldSpeech()`
 *   immediately aborts any in-flight request and stops active audio.
 * - Drives real-time `onProgress(0..1)` directly from actual audio playback time,
 *   pausing progress cleanly during buffering stalls.
 */

export interface InworldStreamOptions {
  text: string;
  speakingRate?: number;
  /** Fired smoothly (~30fps) with normalized playback progress (0..1) */
  onProgress?: (progress: number, isBuffering: boolean) => void;
  /** Fired when audio completes naturally */
  onEnd?: () => void;
  /** Fired when canceled/interrupted */
  onCancel?: () => void;
  /** Fired on missing API key or API failure so caller can fall back to silent text sweep */
  onError?: (reason: string) => void;
}

const MAX_CLIENT_CACHE = 32;
const mp3ByteCache = new Map<string, Uint8Array>();
const inFlightPrefetches = new Map<string, Promise<Uint8Array | null>>();
const inFlightPrefetchAborts = new Map<string, AbortController>();

const CLIENT_FIRST_BYTE_TIMEOUT_MS = 12_000;
const CLIENT_MAX_ATTEMPTS = 2;
const AUDIO_RESUME_GRACE_MS = 1_200;

function isRetryableClientReason(reason: string): boolean {
  return (
    reason === "network_error" ||
    reason === "timeout" ||
    reason === "empty_stream" ||
    reason === "http_502" ||
    reason === "http_504"
  );
}

function isQuotaExhaustedStatus(status: number): boolean {
  return status === 429 || status === 402;
}

function isVoiceLimitLocked(): boolean {
  if (getBuddySnapshot().voiceLimitExhausted) return true;
  if (isVoiceLimitPersisted()) {
    updateBuddyState({
      voiceLimitExhausted: true,
      voiceEnabled: false,
      isTalking: false,
    });
    return true;
  }
  return false;
}

function isVoiceDisabled(): boolean {
  if (isVoiceLimitLocked()) return true;
  return !getBuddySnapshot().voiceEnabled;
}

/** Aborts any pending background TTS prefetches so muted sessions never waste Cartesia tokens. */
export function abortInworldPrefetches() {
  for (const controller of inFlightPrefetchAborts.values()) {
    controller.abort();
  }
  inFlightPrefetchAborts.clear();
  inFlightPrefetches.clear();
}

function markVoiceLimitExhausted() {
  saveVoiceLimitState(true);
  saveSoundPreference("off");
  updateBuddyState({
    voiceLimitExhausted: true,
    voiceEnabled: false,
    isTalking: false,
  });
  stopInworldSpeech();
}

function clearVoiceLimitIfSet() {
  saveVoiceLimitState(false);
  if (getBuddySnapshot().voiceLimitExhausted) {
    updateBuddyState({ voiceLimitExhausted: false });
  }
}

function extractMp3ChunksFromNdjson(ndjson: string): Uint8Array[] {
  const chunks: Uint8Array[] = [];
  for (const line of ndjson.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed) as {
        result?: { audioContent?: string };
        audioContent?: string;
      };
      const b64 = parsed.result?.audioContent ?? parsed.audioContent;
      if (typeof b64 === "string" && b64.length > 0) {
        chunks.push(base64ToBytes(b64));
      }
    } catch {
      // Ignore malformed/empty NDJSON heartbeat lines
    }
  }
  return chunks;
}

function getCachedMp3(key: string): Uint8Array | undefined {
  const hit = mp3ByteCache.get(key);
  if (!hit) return undefined;
  mp3ByteCache.delete(key);
  mp3ByteCache.set(key, hit);
  return hit;
}

function setCachedMp3(key: string, bytes: Uint8Array) {
  if (bytes.byteLength === 0 || bytes.byteLength > 2 * 1024 * 1024) return;
  if (mp3ByteCache.size >= MAX_CLIENT_CACHE) {
    const oldest = mp3ByteCache.keys().next().value;
    if (oldest !== undefined) mp3ByteCache.delete(oldest);
  }
  mp3ByteCache.set(key, bytes);
}

let audioCtx: AudioContext | null = null;
let sharedAnalyser: AnalyserNode | null = null;
let timeDomainBuf: Uint8Array<ArrayBuffer> | null = null;
let freqBuf: Uint8Array<ArrayBuffer> | null = null;
let liveAudioActive = false;
let liveAudioConnected = false;
let adaptivePeakRms = 0.14;
let lastAnalysisAt = 0;

export interface InworldLipSyncFrame {
  /** True only while real TTS audio is actively outputting (not paused/stopped/buffering). */
  active: boolean;
  /** True when the live Web Audio AnalyserNode is connected and delivering PCM samples. */
  hasSignal: boolean;
  /** Raw time-domain RMS amplitude (0..1). */
  rms: number;
  /** Noise-gated, dynamically normalized mouth opening (0..1). Drops to 0 during real pauses. */
  openness: number;
  /** Low-band vowel energy driving rounded "O" / "U" mouth shapes (0..1). */
  roundness: number;
  /** Mid/high-band energy driving wide "E" / "I" / laugh mouth shapes (0..1). */
  wideness: number;
  /** High-band fricative energy driving narrow "S" / "SH" / whisper shapes (0..1). */
  sibilance: number;
}

const SILENT_LIP_SYNC: InworldLipSyncFrame = {
  active: false,
  hasSignal: false,
  rms: 0,
  openness: 0,
  roundness: 0,
  wideness: 0,
  sibilance: 0,
};

let activeSessionId = 0;
let activeAbort: AbortController | null = null;
let activeSources: AudioBufferSourceNode[] = [];
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeMediaNode: MediaElementAudioSourceNode | null = null;
let activeObjectUrl: string | null = null;
let activeRaf: number | null = null;
let activeOnCancel: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function ensureAnalyser(ctx: AudioContext): AnalyserNode {
  if (!sharedAnalyser) {
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.28;
    analyser.minDecibels = -85;
    analyser.maxDecibels = -18;
    analyser.connect(ctx.destination);
    sharedAnalyser = analyser;
    timeDomainBuf = new Uint8Array(
      new ArrayBuffer(analyser.fftSize),
    ) as Uint8Array<ArrayBuffer>;
    freqBuf = new Uint8Array(
      new ArrayBuffer(analyser.frequencyBinCount),
    ) as Uint8Array<ArrayBuffer>;
  }
  return sharedAnalyser;
}

/**
 * Reads the real-time RMS amplitude and formant frequency bands directly from
 * the playing Inworld TTS audio output for accurate audio-driven lip-sync.
 */
export function getInworldLipSyncFrame(): InworldLipSyncFrame {
  if (!liveAudioActive || !liveAudioConnected || !sharedAnalyser || !audioCtx || !timeDomainBuf || !freqBuf) {
    return SILENT_LIP_SYNC;
  }
  if (audioCtx.state !== "running") {
    return {
      ...SILENT_LIP_SYNC,
      active: false,
      hasSignal: false,
    };
  }

  sharedAnalyser.getByteTimeDomainData(timeDomainBuf);
  sharedAnalyser.getByteFrequencyData(freqBuf);

  // 1. Time-domain RMS loudness
  let sumSq = 0;
  const len = timeDomainBuf.length;
  for (let i = 0; i < len; i++) {
    const v = (timeDomainBuf[i] - 128) / 128;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / len);

  // Update adaptive peak tracker smoothly (rises quickly, decays gently)
  const now = performance.now();
  const dt = lastAnalysisAt > 0 ? Math.min(0.1, (now - lastAnalysisAt) / 1000) : 0.016;
  lastAnalysisAt = now;

  if (rms > adaptivePeakRms) {
    adaptivePeakRms = rms;
  } else {
    adaptivePeakRms = Math.max(0.085, adaptivePeakRms - dt * 0.14);
  }

  // Hard noise gate so mouth closes completely during breaths & word/sentence pauses
  const silenceFloor = 0.016;
  if (rms < silenceFloor) {
    return {
      active: true,
      hasSignal: true,
      rms,
      openness: 0,
      roundness: 0,
      wideness: 0,
      sibilance: 0,
    };
  }

  const normalized = Math.min(
    1,
    Math.max(0, (rms - silenceFloor) / Math.max(0.055, adaptivePeakRms * 0.85 - silenceFloor)),
  );
  // Subtle curve so soft syllables still articulate while loud vowels hit crisp peaks
  const openness = Math.pow(normalized, 0.78);

  // 2. Frequency-band viseme estimation (F1 rounded / F2 open-wide / sibilance)
  const binHz = audioCtx.sampleRate / sharedAnalyser.fftSize;
  let lowSum = 0;
  let lowCount = 0;
  let midSum = 0;
  let midCount = 0;
  let highSum = 0;
  let highCount = 0;

  for (let i = 1; i < freqBuf.length; i++) {
    const hz = i * binHz;
    const mag = freqBuf[i] / 255;
    if (hz >= 180 && hz < 720) {
      lowSum += mag;
      lowCount++;
    } else if (hz >= 720 && hz < 2300) {
      midSum += mag;
      midCount++;
    } else if (hz >= 2300 && hz <= 6800) {
      highSum += mag;
      highCount++;
    }
  }

  const lowE = lowCount > 0 ? lowSum / lowCount : 0;
  const midE = midCount > 0 ? midSum / midCount : 0;
  const highE = highCount > 0 ? highSum / highCount : 0;
  const totalE = lowE + midE + highE + 0.0001;

  // Normalized spectral ratios driving natural viseme shapes
  const roundRaw = (lowE / totalE - 0.34) * 2.4;
  const wideRaw = ((midE * 1.15 + highE * 0.45) / totalE - 0.42) * 2.3;
  const sibRaw = (highE / totalE - 0.28) * 3.2;

  const roundness = Math.min(1, Math.max(0, roundRaw)) * Math.min(1, openness * 1.4);
  const wideness = Math.min(1, Math.max(0, wideRaw)) * Math.min(1, openness * 1.4);
  const sibilance = Math.min(1, Math.max(0, sibRaw));

  return {
    active: true,
    hasSignal: true,
    rms,
    openness: Math.max(0, openness - sibilance * 0.22),
    roundness,
    wideness,
    sibilance,
  };
}

/** Call inside a user click/tap gesture to unlock browser Web Audio playback (iOS/Safari/Chrome). */
export function unlockInworldAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    const silent = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore gesture unlock errors
  }
}

/** Soft, tactile rising/falling chime when toggling sound On or Off. */
export function playUiToggleSound(isOn: boolean) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    if (isOn) {
      osc.frequency.setValueAtTime(520, start);
      osc.frequency.exponentialRampToValueAtTime(780, start + 0.075);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
    } else {
      osc.frequency.setValueAtTime(420, start);
      osc.frequency.exponentialRampToValueAtTime(260, start + 0.065);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.07, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.095);
    }
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.12);
  } catch {
    // Ignore audio feedback errors
  }
}

/** Soft warm harmonic chime played when pressing or clicking Enter in the preloader. */
export function playUiEnterSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + 0.004;
    const notes = [
      { freq: 440, delay: 0, dur: 0.18, peak: 0.065 },
      { freq: 659.25, delay: 0.045, dur: 0.22, peak: 0.055 },
    ];
    for (const note of notes) {
      const t0 = start + note.delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(note.peak, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + note.dur + 0.01);
    }
  } catch {
    // Ignore audio feedback errors
  }
}

/**
 * Quietly downloads and caches a Buddy line's MP3 audio in the background so
 * slow connections or serverless cold starts never delay speech on playback.
 * Never interrupts active speech and safely deduplicates concurrent requests.
 */
export function prefetchInworldSpeech(
  rawText: string,
  speakingRate = 1.0,
): Promise<Uint8Array | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (isVoiceDisabled()) return Promise.resolve(null);
  const text = rawText.trim();
  if (!text) return Promise.resolve(null);

  const cacheKey = `${speakingRate}::${text}`;
  const cached = getCachedMp3(cacheKey);
  if (cached) return Promise.resolve(cached);

  const existing = inFlightPrefetches.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<Uint8Array | null> => {
    for (let attempt = 1; attempt <= CLIENT_MAX_ATTEMPTS; attempt++) {
      if (isVoiceDisabled()) return null;
      const controller = new AbortController();
      let timedOut = false;
      inFlightPrefetchAborts.set(cacheKey, controller);
      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, CLIENT_FIRST_BYTE_TIMEOUT_MS);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, speakingRate }),
          signal: controller.signal,
        });
        window.clearTimeout(timeoutId);

        if (!res.ok) {
          if (isQuotaExhaustedStatus(res.status)) {
            markVoiceLimitExhausted();
            return null;
          }
          if (isVoiceDisabled()) return null;
          const retryable = res.status === 502 || res.status === 504;
          if (attempt < CLIENT_MAX_ATTEMPTS && retryable) {
            await new Promise((r) => setTimeout(r, 350 * attempt));
            continue;
          }
          return null;
        }

        clearVoiceLimitIfSet();
        if (isVoiceDisabled()) return null;
        const bodyText = await res.text();
        if (isVoiceDisabled()) return null;
        const chunks = extractMp3ChunksFromNdjson(bodyText);
        if (chunks.length === 0) {
          if (isVoiceDisabled()) return null;
          if (attempt < CLIENT_MAX_ATTEMPTS) {
            await new Promise((r) => setTimeout(r, 350 * attempt));
            continue;
          }
          return null;
        }

        const merged = concatBytes(chunks);
        setCachedMp3(cacheKey, merged);
        return merged;
      } catch {
        window.clearTimeout(timeoutId);
        if ((controller.signal.aborted && !timedOut) || isVoiceDisabled()) {
          return null;
        }
        if (attempt < CLIENT_MAX_ATTEMPTS) {
          await new Promise((r) => setTimeout(r, 350 * attempt));
          continue;
        }
        return null;
      } finally {
        window.clearTimeout(timeoutId);
        if (inFlightPrefetchAborts.get(cacheKey) === controller) {
          inFlightPrefetchAborts.delete(cacheKey);
        }
      }
    }
    return null;
  })().finally(() => {
    if (inFlightPrefetches.get(cacheKey) === promise) {
      inFlightPrefetches.delete(cacheKey);
    }
  });

  inFlightPrefetches.set(cacheKey, promise);
  return promise;
}

export function stopInworldSpeech() {
  activeSessionId += 1;
  liveAudioActive = false;
  liveAudioConnected = false;
  adaptivePeakRms = 0.14;
  lastAnalysisAt = 0;

  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }

  if (!getBuddySnapshot().voiceEnabled || getBuddySnapshot().voiceLimitExhausted) {
    abortInworldPrefetches();
  }

  if (activeRaf !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(activeRaf);
    activeRaf = null;
  }

  for (const src of activeSources) {
    try {
      src.onended = null;
      src.stop();
      src.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
  }
  activeSources = [];

  if (activeMediaNode) {
    try {
      activeMediaNode.disconnect();
    } catch {
      // Ignore teardown errors
    }
    activeMediaNode = null;
  }

  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.src = "";
    } catch {
      // Ignore teardown errors
    }
    activeHtmlAudio = null;
  }

  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }

  const cancelCb = activeOnCancel;
  activeOnCancel = null;
  cancelCb?.();
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

function estimateSpeechSeconds(text: string, speakingRate = 1.0): number {
  const words = text.split(/\s+/).filter(Boolean);
  let sec = 0.24;
  for (const w of words) {
    sec += 0.19 + Math.min(w.length, 9) * 0.017;
    if (/[.!?…]$/.test(w)) sec += 0.26;
    else if (/[,;:—–]$/.test(w)) sec += 0.13;
  }
  return Math.max(0.65, sec / Math.max(0.6, speakingRate));
}

function playBlobWithHtmlAudio(
  sessionId: number,
  bytes: Uint8Array,
  opts: InworldStreamOptions,
) {
  const arrayCopy = new Uint8Array(bytes.byteLength);
  arrayCopy.set(bytes);
  const blob = new Blob([arrayCopy], { type: "audio/mpeg" });
  const url = URL.createObjectURL(blob);
  activeObjectUrl = url;

  const audio = new Audio(url);
  activeHtmlAudio = audio;
  let lastEmit = 0;

  // Wire blob audio element through the shared AnalyserNode ONLY when AudioContext
  // is actively running — attaching a suspended context would mute audible output.
  const ctx = getAudioContext();
  if (ctx && ctx.state === "running") {
    try {
      const analyser = ensureAnalyser(ctx);
      const mediaNode = ctx.createMediaElementSource(audio);
      mediaNode.connect(analyser);
      activeMediaNode = mediaNode;
      liveAudioConnected = true;
    } catch {
      liveAudioConnected = false;
    }
  } else {
    liveAudioConnected = false;
  }

  const tick = (now: number) => {
    if (sessionId !== activeSessionId) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 1;
    const progress = Math.min(1, audio.currentTime / dur);
    const buffering = audio.readyState < 3 && !audio.ended;
    liveAudioActive = !buffering && !audio.paused && !audio.ended;
    if (now - lastEmit >= 32 || progress >= 1) {
      lastEmit = now;
      opts.onProgress?.(progress, buffering);
    }
    if (!audio.ended && !audio.paused) {
      activeRaf = window.requestAnimationFrame(tick);
    }
  };

  audio.onplay = () => {
    if (sessionId !== activeSessionId) return;
    liveAudioActive = true;
    activeRaf = window.requestAnimationFrame(tick);
  };

  audio.onpause = () => {
    if (sessionId !== activeSessionId) return;
    liveAudioActive = false;
  };

  audio.onended = () => {
    if (sessionId !== activeSessionId) return;
    liveAudioActive = false;
    liveAudioConnected = false;
    if (activeRaf !== null) {
      window.cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
    opts.onProgress?.(1, false);
    if (activeObjectUrl === url) {
      URL.revokeObjectURL(url);
      activeObjectUrl = null;
    }
    if (activeMediaNode) {
      try {
        activeMediaNode.disconnect();
      } catch {
        // Ignore teardown errors
      }
      activeMediaNode = null;
    }
    activeHtmlAudio = null;
    activeOnCancel = null;
    opts.onEnd?.();
  };

  audio.onerror = () => {
    if (sessionId !== activeSessionId) return;
    opts.onError?.("audio_playback_error");
  };

  audio.play().catch(() => {
    if (sessionId !== activeSessionId) return;
    opts.onError?.("autoplay_blocked");
  });
}

async function playFullCachedBuffer(
  sessionId: number,
  bytes: Uint8Array,
  opts: InworldStreamOptions,
) {
  const ctx = getAudioContext();
  if (!ctx) {
    playBlobWithHtmlAudio(sessionId, bytes, opts);
    return;
  }

  try {
    const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const decoded = await ctx.decodeAudioData(ab);
    if (sessionId !== activeSessionId) return;

    const analyser = ensureAnalyser(ctx);
    const src = ctx.createBufferSource();
    src.buffer = decoded;
    src.connect(analyser);
    activeSources.push(src);
    liveAudioConnected = true;

    const startCtxTime = ctx.currentTime + 0.015;
    const duration = Math.max(0.05, decoded.duration);
    const waitStartedAt = performance.now();
    let lastEmit = 0;

    src.start(startCtxTime);
    liveAudioActive = true;

    const tick = (now: number) => {
      if (sessionId !== activeSessionId) return;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
        if (now - waitStartedAt > AUDIO_RESUME_GRACE_MS) {
          // Fall back cleanly to native HTML <audio> instead of silently dropping speech
          try {
            src.onended = null;
            src.stop();
            src.disconnect();
          } catch {
            // Ignore teardown errors
          }
          activeSources = activeSources.filter((s) => s !== src);
          liveAudioActive = false;
          liveAudioConnected = false;
          playBlobWithHtmlAudio(sessionId, bytes, opts);
          return;
        }
      }
      const elapsed = Math.max(0, ctx.currentTime - startCtxTime);
      const progress = Math.min(1, elapsed / duration);
      liveAudioActive = elapsed >= 0 && progress < 1;
      if (now - lastEmit >= 32 || progress >= 1) {
        lastEmit = now;
        opts.onProgress?.(progress, false);
      }
      if (progress < 1) {
        activeRaf = window.requestAnimationFrame(tick);
      }
    };
    activeRaf = window.requestAnimationFrame(tick);

    src.onended = () => {
      if (sessionId !== activeSessionId) return;
      liveAudioActive = false;
      liveAudioConnected = false;
      if (activeRaf !== null) {
        window.cancelAnimationFrame(activeRaf);
        activeRaf = null;
      }
      opts.onProgress?.(1, false);
      activeOnCancel = null;
      opts.onEnd?.();
    };
  } catch {
    playBlobWithHtmlAudio(sessionId, bytes, opts);
  }
}

/**
 * Streams real-time Inworld TTS (`inworld-tts-2`, voice `Arthur`) via `/api/tts`.
 * Automatically cancels any previously playing audio so voices never overlap.
 */
export async function streamInworldSpeech(opts: InworldStreamOptions): Promise<void> {
  const text = opts.text.trim();
  stopInworldSpeech();
  if (!text) {
    opts.onEnd?.();
    return;
  }

  if (isVoiceLimitLocked()) {
    opts.onError?.("quota_exhausted");
    return;
  }

  if (!getBuddySnapshot().voiceEnabled) {
    opts.onError?.("voice_disabled");
    return;
  }

  const sessionId = activeSessionId;
  activeOnCancel = opts.onCancel ?? null;
  const activeRate = opts.speakingRate ?? 1.0;
  const cacheKey = `${activeRate}::${text}`;

  opts.onProgress?.(0, true);

  // 1. Instant browser-cached replay (zero network & zero quota usage)
  const cached = getCachedMp3(cacheKey);
  if (cached) {
    await playFullCachedBuffer(sessionId, cached, opts);
    return;
  }

  // 2. If this exact line is already prefetching, await it instead of restarting from scratch
  const inFlight = inFlightPrefetches.get(cacheKey);
  if (inFlight) {
    const prefetched = await inFlight;
    if (sessionId !== activeSessionId || isVoiceDisabled()) return;
    if (prefetched && prefetched.byteLength > 0) {
      await playFullCachedBuffer(sessionId, prefetched, opts);
      return;
    }
  }

  for (let attempt = 1; attempt <= CLIENT_MAX_ATTEMPTS; attempt++) {
    if (sessionId !== activeSessionId || isVoiceDisabled()) return;

    const controller = new AbortController();
    activeAbort = controller;
    let timedOut = false;
    const firstByteTimer = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, CLIENT_FIRST_BYTE_TIMEOUT_MS);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          speakingRate: activeRate,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(firstByteTimer);

      if (sessionId !== activeSessionId || isVoiceDisabled()) return;

      if (!res.ok || !res.body) {
        if (isQuotaExhaustedStatus(res.status)) {
          markVoiceLimitExhausted();
          opts.onError?.("quota_exhausted");
          return;
        }
        const reason =
          res.status === 503
            ? "missing_key"
            : res.status === 401
              ? "unauthorized"
              : `http_${res.status}`;
        if (attempt < CLIENT_MAX_ATTEMPTS && isRetryableClientReason(reason)) {
          await new Promise((r) => setTimeout(r, 350 * attempt));
          continue;
        }
        opts.onError?.(reason);
        return;
      }

      clearVoiceLimitIfSet();

      const ctx = getAudioContext();
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      const rawMp3Chunks: Uint8Array[] = [];
      let pendingDecodeChunks: Uint8Array[] = [];
      const estimatedSec = estimateSpeechSeconds(text, activeRate);

      let ndjsonBuffer = "";
      let nextStartTime = 0;
      let totalBufferedSec = 0;
      let playedSec = 0;
      let lastFrameCtxTime = ctx?.currentTime ?? 0;
      let lastScheduledEndTime = 0;
      let lastEmit = 0;
      let playbackStarted = false;
      let streamDone = false;
      let decodeChain = Promise.resolve();

      const startSyncLoop = () => {
        if (!ctx) return;
        const waitStartedAt = performance.now();
        const syncTick = (now: number) => {
          if (sessionId !== activeSessionId) return;
          if (ctx.state === "suspended") {
            void ctx.resume().catch(() => {});
            if (now - waitStartedAt > AUDIO_RESUME_GRACE_MS) {
              // Avoid silent drop: wait for stream completion or cancel cleanly and fall back
              if (streamDone && rawMp3Chunks.length > 0) {
                for (const src of activeSources) {
                  try {
                    src.onended = null;
                    src.stop();
                    src.disconnect();
                  } catch {
                    // Ignore teardown errors
                  }
                }
                activeSources = [];
                liveAudioActive = false;
                liveAudioConnected = false;
                const merged = concatBytes(rawMp3Chunks);
                setCachedMp3(cacheKey, merged);
                playBlobWithHtmlAudio(sessionId, merged, opts);
                return;
              }
              stopInworldSpeech();
              opts.onError?.("autoplay_blocked");
              return;
            }
          }
          const cNow = ctx.currentTime;
          const dt = Math.max(0, Math.min(0.1, cNow - lastFrameCtxTime));
          lastFrameCtxTime = cNow;

          const isPlaying = cNow < lastScheduledEndTime - 0.015;
          liveAudioActive = playbackStarted && isPlaying;
          if (playbackStarted && isPlaying) {
            playedSec = Math.min(totalBufferedSec, playedSec + dt);
          }

          const effectiveTotal = streamDone
            ? Math.max(0.05, totalBufferedSec)
            : Math.max(totalBufferedSec + 0.12, estimatedSec);
          const progress =
            streamDone && !isPlaying && playedSec >= totalBufferedSec - 0.03
              ? 1
              : Math.min(0.99, playedSec / effectiveTotal);

          if (now - lastEmit >= 16 || progress >= 1) {
            lastEmit = now;
            opts.onProgress?.(progress, !isPlaying && !streamDone);
          }

          if (streamDone && !isPlaying) {
            liveAudioActive = false;
            liveAudioConnected = false;
            const merged = concatBytes(rawMp3Chunks);
            setCachedMp3(cacheKey, merged);
            opts.onProgress?.(1, false);
            activeRaf = null;
            activeOnCancel = null;
            opts.onEnd?.();
            return;
          }

          activeRaf = window.requestAnimationFrame(syncTick);
        };
        activeRaf = window.requestAnimationFrame(syncTick);
      };

      const enqueueMp3Chunk = (bytes: Uint8Array) => {
        if (bytes.byteLength === 0) return;
        rawMp3Chunks.push(bytes);

        if (!ctx) return;

        decodeChain = decodeChain.then(async () => {
          if (sessionId !== activeSessionId) return;
          // Combine with any previously un-decoded partial MP3 frame bytes
          const candidate =
            pendingDecodeChunks.length > 0
              ? concatBytes([...pendingDecodeChunks, bytes])
              : bytes;
          try {
            const ab = candidate.buffer.slice(
              candidate.byteOffset,
              candidate.byteOffset + candidate.byteLength,
            ) as ArrayBuffer;
            const decoded = await ctx.decodeAudioData(ab);
            if (sessionId !== activeSessionId) return;
            pendingDecodeChunks = [];

            const analyser = ensureAnalyser(ctx);
            const src = ctx.createBufferSource();
            src.buffer = decoded;
            src.connect(analyser);
            activeSources.push(src);
            liveAudioConnected = true;

            const cNow = ctx.currentTime;
            if (!playbackStarted) {
              nextStartTime = cNow + 0.018;
              lastFrameCtxTime = cNow;
              playbackStarted = true;
              startSyncLoop();
            } else if (nextStartTime < cNow + 0.004) {
              nextStartTime = cNow + 0.006;
            }

            src.start(nextStartTime);
            nextStartTime += decoded.duration;
            totalBufferedSec += decoded.duration;
            lastScheduledEndTime = nextStartTime;

            src.onended = () => {
              activeSources = activeSources.filter((s) => s !== src);
            };
          } catch {
            // Retain bytes so split MP3 frames can decode together with the next chunk
            pendingDecodeChunks.push(bytes);
          }
        });
      };

      const processLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        try {
          const parsed = JSON.parse(trimmed) as {
            result?: { audioContent?: string };
            audioContent?: string;
          };
          const b64 = parsed.result?.audioContent ?? parsed.audioContent;
          if (typeof b64 === "string" && b64.length > 0) {
            enqueueMp3Chunk(base64ToBytes(b64));
          }
        } catch {
          // Ignore malformed/empty NDJSON heartbeat lines
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (sessionId !== activeSessionId) {
          void reader.cancel().catch(() => {});
          return;
        }
        if (done) break;
        if (value) {
          ndjsonBuffer += decoder.decode(value, { stream: true });
          const lines = ndjsonBuffer.split(/\r?\n/);
          ndjsonBuffer = lines.pop() ?? "";
          for (const line of lines) {
            processLine(line);
          }
        }
      }

      if (ndjsonBuffer.trim()) {
        processLine(ndjsonBuffer);
      }

      await decodeChain;
      if (sessionId !== activeSessionId) return;

      streamDone = true;

      if (rawMp3Chunks.length === 0) {
        if (attempt < CLIENT_MAX_ATTEMPTS) {
          await new Promise((r) => setTimeout(r, 350 * attempt));
          continue;
        }
        opts.onError?.("empty_stream");
        return;
      }

      const merged = concatBytes(rawMp3Chunks);
      setCachedMp3(cacheKey, merged);

      // If incremental chunk decoding wasn't supported or didn't start, play merged MP3 Blob
      if (!playbackStarted) {
        playBlobWithHtmlAudio(sessionId, merged, opts);
      }
      return;
    } catch (err) {
      window.clearTimeout(firstByteTimer);
      if (sessionId !== activeSessionId || isVoiceDisabled()) return;
      if (err instanceof DOMException && err.name === "AbortError" && !timedOut) {
        return;
      }
      if (attempt < CLIENT_MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
        continue;
      }
      opts.onError?.(timedOut ? "timeout" : "network_error");
      return;
    } finally {
      window.clearTimeout(firstByteTimer);
      if (activeAbort === controller) {
        activeAbort = null;
      }
    }
  }
}
