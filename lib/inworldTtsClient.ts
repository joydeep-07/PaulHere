"use client";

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
let activeSessionId = 0;
let activeAbort: AbortController | null = null;
let activeSources: AudioBufferSourceNode[] = [];
let activeHtmlAudio: HTMLAudioElement | null = null;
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

/** Call inside a user click/tap gesture to unlock browser Web Audio playback. */
export function unlockInworldAudio() {
  getAudioContext();
}

export function stopInworldSpeech() {
  activeSessionId += 1;

  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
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

function estimateSpeechSeconds(text: string, speakingRate = 1.16): number {
  const words = text.split(/\s+/).filter(Boolean);
  let sec = 0.2;
  for (const w of words) {
    sec += 0.165 + Math.min(w.length, 9) * 0.015;
    if (/[.!?…]$/.test(w)) sec += 0.14;
    else if (/[,;:—–]$/.test(w)) sec += 0.07;
  }
  return Math.max(0.55, sec / Math.max(0.6, speakingRate));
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

  const tick = (now: number) => {
    if (sessionId !== activeSessionId) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 1;
    const progress = Math.min(1, audio.currentTime / dur);
    if (now - lastEmit >= 32 || progress >= 1) {
      lastEmit = now;
      opts.onProgress?.(progress, audio.readyState < 3 && !audio.ended);
    }
    if (!audio.ended && !audio.paused) {
      activeRaf = window.requestAnimationFrame(tick);
    }
  };

  audio.onplay = () => {
    if (sessionId !== activeSessionId) return;
    activeRaf = window.requestAnimationFrame(tick);
  };

  audio.onended = () => {
    if (sessionId !== activeSessionId) return;
    if (activeRaf !== null) {
      window.cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
    opts.onProgress?.(1, false);
    if (activeObjectUrl === url) {
      URL.revokeObjectURL(url);
      activeObjectUrl = null;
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

    const src = ctx.createBufferSource();
    src.buffer = decoded;
    src.connect(ctx.destination);
    activeSources.push(src);

    const startCtxTime = ctx.currentTime + 0.015;
    const duration = Math.max(0.05, decoded.duration);
    const waitStartedAt = performance.now();
    let lastEmit = 0;

    src.start(startCtxTime);

    const tick = (now: number) => {
      if (sessionId !== activeSessionId) return;
      if (ctx.state === "suspended" && now - waitStartedAt > 300) {
        stopInworldSpeech();
        opts.onError?.("autoplay_blocked");
        return;
      }
      const elapsed = Math.max(0, ctx.currentTime - startCtxTime);
      const progress = Math.min(1, elapsed / duration);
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

  const sessionId = activeSessionId;
  activeOnCancel = opts.onCancel ?? null;
  const activeRate = opts.speakingRate ?? 1.16;
  const cacheKey = `${activeRate}::${text}`;

  opts.onProgress?.(0, true);

  // Instant browser-cached replay (zero network & zero quota usage)
  const cached = getCachedMp3(cacheKey);
  if (cached) {
    await playFullCachedBuffer(sessionId, cached, opts);
    return;
  }

  const controller = new AbortController();
  activeAbort = controller;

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

    if (sessionId !== activeSessionId) return;

    if (!res.ok || !res.body) {
      const reason =
        res.status === 503
          ? "missing_key"
          : res.status === 429
            ? "rate_limited"
            : res.status === 401
              ? "unauthorized"
              : `http_${res.status}`;
      opts.onError?.(reason);
      return;
    }

    const ctx = getAudioContext();
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    const rawMp3Chunks: Uint8Array[] = [];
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
    let decodeFailed = false;
    let decodeChain = Promise.resolve();

    const startSyncLoop = () => {
      if (!ctx) return;
      const waitStartedAt = performance.now();
      const syncTick = (now: number) => {
        if (sessionId !== activeSessionId) return;
        if (ctx.state === "suspended" && now - waitStartedAt > 300) {
          stopInworldSpeech();
          opts.onError?.("autoplay_blocked");
          return;
        }
        const cNow = ctx.currentTime;
        const dt = Math.max(0, Math.min(0.1, cNow - lastFrameCtxTime));
        lastFrameCtxTime = cNow;

        const isPlaying = cNow < lastScheduledEndTime - 0.015;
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

      if (!ctx || decodeFailed) return;

      decodeChain = decodeChain.then(async () => {
        if (sessionId !== activeSessionId || decodeFailed) return;
        try {
          const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
          const decoded = await ctx.decodeAudioData(ab);
          if (sessionId !== activeSessionId) return;

          const src = ctx.createBufferSource();
          src.buffer = decoded;
          src.connect(ctx.destination);
          activeSources.push(src);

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
          // If an individual streamed MP3 frame lacks headers, fall back cleanly to full Blob after stream ends
          decodeFailed = true;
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
      opts.onError?.("empty_stream");
      return;
    }

    const merged = concatBytes(rawMp3Chunks);
    setCachedMp3(cacheKey, merged);

    // If incremental chunk decoding wasn't supported or didn't start, play merged MP3 Blob
    if (!playbackStarted) {
      playBlobWithHtmlAudio(sessionId, merged, opts);
    }
  } catch (err) {
    if (sessionId !== activeSessionId) return;
    if (err instanceof DOMException && err.name === "AbortError") return;
    opts.onError?.("network_error");
  } finally {
    if (activeAbort === controller) {
      activeAbort = null;
    }
  }
}
