import { NextResponse } from "next/server";

const INWORLD_STREAM_URL = "https://api.inworld.ai/tts/v1/voice:stream";
const DEFAULT_MODEL = "inworld-tts-2";
const DEFAULT_VOICE = "Arthur";
const DEFAULT_DELIVERY_MODE = "BALANCED";
const DEFAULT_LANGUAGE = "AUTO";
const DEFAULT_SPEAKING_RATE = 1.16;
const MAX_TEXT_CHARS = 2_000;
const MAX_CACHE_ENTRIES = 48;
const MAX_CACHEABLE_BYTES = 2 * 1024 * 1024;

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

  let upstream: Response;
  try {
    upstream = await fetch(INWORLD_STREAM_URL, {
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
      signal: req.signal,
    });
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === "AbortError";
    if (isAbort) {
      return new Response(null, { status: 499 });
    }
    return NextResponse.json(
      { error: "upstream_unreachable", message: "Could not reach Inworld TTS API." },
      { status: 502 },
    );
  }

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 ? 429 : upstream.status === 401 ? 401 : 502;
    return NextResponse.json(
      {
        error: status === 429 ? "rate_limited" : status === 401 ? "unauthorized" : "tts_failed",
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
