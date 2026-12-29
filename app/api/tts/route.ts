import { NextResponse } from "next/server";

export const maxDuration = 30;

const INWORLD_STREAM_URL = "https://api.inworld.ai/tts/v1/voice:stream";
const DEFAULT_MODEL = "inworld-tts-2";
const DEFAULT_VOICE = "Arthur";
const DEFAULT_DELIVERY_MODE = "BALANCED";
const DEFAULT_LANGUAGE = "AUTO";
const DEFAULT_SPEAKING_RATE = 1.0;
const MAX_TEXT_CHARS = 2_000;
const MAX_CACHE_ENTRIES = 48;
const MAX_CACHEABLE_BYTES = 2 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 18_000;
const UPSTREAM_MAX_ATTEMPTS = 2;

function isRetryableStatus(status: number): boolean {
  return status === 408 || status >= 500;
}

function isQuotaExhaustedMessage(status: number, bodyText: string): boolean {
  if (status === 402 || status === 429) return true;
  return /quota|rate.?limit|credit|billing|insufficient|exhausted|exceeded|free.?tier/i.test(
    bodyText,
  );
}

function createCombinedSignal(parent: AbortSignal, timeoutMs: number): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (parent.aborted) {
    controller.abort();
  } else {
    parent.addEventListener("abort", onParentAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      parent.removeEventListener("abort", onParentAbort);
    },
  };
}

// In-memory LRU cache of raw NDJSON stream bytes so repeated Buddy lines are instant
const streamCache = new Map<string, Uint8Array>();

function getCached(key: string): Uint8Array | undefined {
  const hit = streamCache.get(key);
  if (!hit) return undefined;
  streamCache.delete(key);
  streamCache.set(key, hit);
  return hit;
}

function setCached(key: string, bytes: Uint8Array) {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_CACHEABLE_BYTES) return;
  if (streamCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = streamCache.keys().next().value;
    if (oldest !== undefined) streamCache.delete(oldest);
  }
  streamCache.set(key, bytes);
}

/**
 * Proxies Inworld TTS HTTP Streaming (`POST https://api.inworld.ai/tts/v1/voice:stream`)
 * using server-side `INWORLD_API_KEY` (`Authorization: Basic <api-key>`, no extra encoding).
 * Returns chunked NDJSON lines containing `{ "result": { "audioContent": "<base64-mp3>" } }`.
 */
export async function POST(req: Request) {
  const apiKey = process.env.INWORLD_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_key",
        message:
          "INWORLD_API_KEY is not configured on the server. Add it in .env or your hosting secret manager.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const record =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const rawText = typeof record.text === "string" ? record.text.trim() : "";
  if (!rawText) {
    return NextResponse.json(
      { error: "missing_text", message: "Text is required." },
      { status: 400 },
    );
  }

  const text = rawText.slice(0, MAX_TEXT_CHARS);
  const modelId = process.env.INWORLD_TTS_MODEL?.trim() || DEFAULT_MODEL;
  const voiceId = process.env.INWORLD_TTS_VOICE?.trim() || DEFAULT_VOICE;
  const deliveryMode =
    process.env.INWORLD_TTS_DELIVERY_MODE?.trim() || DEFAULT_DELIVERY_MODE;
  const language = process.env.INWORLD_TTS_LANGUAGE?.trim() || DEFAULT_LANGUAGE;
  const speakingRate =
    typeof record.speakingRate === "number" &&
    Number.isFinite(record.speakingRate) &&
    record.speakingRate >= 0.5 &&
    record.speakingRate <= 2.0
      ? record.speakingRate
      : DEFAULT_SPEAKING_RATE;

  const cacheKey = `${modelId}::${voiceId}::${deliveryMode}::${language}::${speakingRate}::${text}`;
  const cached = getCached(cacheKey);
  if (cached) {
    const copy = new Uint8Array(cached.byteLength);
    copy.set(cached);
    return new Response(copy, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "X-TTS-Provider": "inworld-cache",
        "X-TTS-Voice": voiceId,
        "Cache-Control": "no-store",
      },
    });
  }

  let upstream: Response | null = null;
  let lastUpstreamStatus = 0;
  let quotaExhausted = false;

  for (let attempt = 1; attempt <= UPSTREAM_MAX_ATTEMPTS; attempt++) {
    if (req.signal.aborted) {
      return new Response(null, { status: 499 });
    }

    const { signal, cleanup } = createCombinedSignal(
      req.signal,
      UPSTREAM_TIMEOUT_MS,
    );

    try {
      const res = await fetch(INWORLD_STREAM_URL, {
        method: "POST",
        headers: {
          Authorization: `Basic ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          voice_id: voiceId,
          model_id: modelId,
          audio_config: {
            audio_encoding: "MP3",
            speaking_rate: speakingRate,
          },
          delivery_mode: deliveryMode,
          language,
        }),
        cache: "no-store",
        signal,
      });
      cleanup();

      if (res.ok && res.body) {
        upstream = res;
        break;
      }

      lastUpstreamStatus = res.status;
      const errText = await res.text().catch(() => "");
      if (isQuotaExhaustedMessage(res.status, errText)) {
        quotaExhausted = true;
        break;
      }
      if (attempt < UPSTREAM_MAX_ATTEMPTS && isRetryableStatus(res.status)) {
        await new Promise((r) => setTimeout(r, 250 * attempt));
        continue;
      }
      break;
    } catch (err) {
      cleanup();
      if (req.signal.aborted) {
        return new Response(null, { status: 499 });
      }
      if (attempt < UPSTREAM_MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 250 * attempt));
        continue;
      }
      const isTimeout = err instanceof DOMException && err.name === "AbortError";
      return NextResponse.json(
        {
          error: isTimeout ? "upstream_timeout" : "upstream_unreachable",
          message: isTimeout
            ? "Inworld TTS API timed out."
            : "Could not reach Inworld TTS API.",
        },
        { status: 502 },
      );
    }
  }

  if (!upstream || !upstream.body) {
    if (quotaExhausted) {
      return NextResponse.json(
        {
          error: "quota_exhausted",
          message: "Inworld TTS free-tier limit has been reached.",
        },
        { status: 429 },
      );
    }
    const status = lastUpstreamStatus === 401 ? 401 : 502;
    return NextResponse.json(
      {
        error: status === 401 ? "unauthorized" : "tts_failed",
        message: "Inworld TTS request failed.",
      },
      { status },
    );
  }

  const reader = upstream.body.getReader();
  const collected: Uint8Array[] = [];
  let collectedBytes = 0;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (req.signal.aborted) {
            void reader.cancel().catch(() => {});
            break;
          }
          if (done) break;
          if (value && value.byteLength > 0) {
            const copy = value.slice();
            controller.enqueue(copy);
            if (collectedBytes + copy.byteLength <= MAX_CACHEABLE_BYTES) {
              collected.push(copy);
              collectedBytes += copy.byteLength;
            }
          }
        }

        if (!req.signal.aborted && collected.length > 0 && collectedBytes > 0) {
          const merged = new Uint8Array(collectedBytes);
          let offset = 0;
          for (const piece of collected) {
            merged.set(piece, offset);
            offset += piece.byteLength;
          }
          setCached(cacheKey, merged);
        }

        controller.close();
      } catch (err) {
        if (req.signal.aborted) {
          controller.close();
          return;
        }
        controller.error(err);
      }
    },
    cancel() {
      void reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "X-TTS-Provider": "inworld",
      "X-TTS-Model": modelId,
      "X-TTS-Voice": voiceId,
      "Cache-Control": "no-store",
    },
  });
}
