import { NextResponse } from "next/server";

export const maxDuration = 30;

const CARTESIA_TTS_URL = "https://api.cartesia.ai/tts/bytes";
const DEFAULT_API_VERSION = "2026-08-14";
const DEFAULT_MODEL = "sonic-3.6";
const DEFAULT_VOICE_ID = "47c38ca4-5f35-497b-b1a3-415245fb35e1";
const DEFAULT_SAMPLE_RATE = 44100;
const DEFAULT_BIT_RATE = 128000;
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

// In-memory LRU cache of NDJSON payloads so repeated Buddy lines are instant
const streamCache = new Map<string, string>();

function getCached(key: string): string | undefined {
  const hit = streamCache.get(key);
  if (!hit) return undefined;
  streamCache.delete(key);
  streamCache.set(key, hit);
  return hit;
}

function setCached(key: string, ndjsonLine: string) {
  if (!ndjsonLine || ndjsonLine.length > MAX_CACHEABLE_BYTES) return;
  if (streamCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = streamCache.keys().next().value;
    if (oldest !== undefined) streamCache.delete(oldest);
  }
  streamCache.set(key, ndjsonLine);
}

/**
 * Proxies Cartesia Text-to-Speech Bytes (`POST https://api.cartesia.ai/tts/bytes`)
 * using server-side `CARTESIA_API_KEY`.
 * Returns NDJSON `{ "result": { "audioContent": "<base64-mp3>" } }` to keep the
 * client player, prefetching, caching, quota lock, and lip-sync contract seamless.
 */
export async function POST(req: Request) {
  const apiKey = process.env.CARTESIA_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "missing_key",
        message:
          "CARTESIA_API_KEY is not configured on the server. Add it in .env or your hosting secret manager.",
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
  const modelId = process.env.CARTESIA_MODEL_ID?.trim() || DEFAULT_MODEL;
  const voiceId = process.env.CARTESIA_VOICE_ID?.trim() || DEFAULT_VOICE_ID;
  const apiVersion =
    process.env.CARTESIA_API_VERSION?.trim() || DEFAULT_API_VERSION;

  const cacheKey = `${modelId}::${voiceId}::${text}`;
  const cached = getCached(cacheKey);
  if (cached) {
    return new Response(cached, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "X-TTS-Provider": "cartesia-cache",
        "X-TTS-Model": modelId,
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
      const res = await fetch(CARTESIA_TTS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Cartesia-Version": apiVersion,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model_id: modelId,
          transcript: text,
          voice: {
            mode: "id",
            id: voiceId,
          },
          output_format: {
            container: "mp3",
            sample_rate: DEFAULT_SAMPLE_RATE,
            bit_rate: DEFAULT_BIT_RATE,
          },
        }),
        cache: "no-store",
        signal,
      });
      cleanup();

      if (res.ok) {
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
            ? "Cartesia TTS API timed out."
            : "Could not reach Cartesia TTS API.",
        },
        { status: 502 },
      );
    }
  }

  if (!upstream) {
    if (quotaExhausted) {
      return NextResponse.json(
        {
          error: "quota_exhausted",
          message: "Cartesia TTS free-tier limit has been reached.",
        },
        { status: 429 },
      );
    }
    const status = lastUpstreamStatus === 401 ? 401 : 502;
    return NextResponse.json(
      {
        error: status === 401 ? "unauthorized" : "tts_failed",
        message: "Cartesia TTS request failed.",
      },
      { status },
    );
  }

  let mp3Bytes: Uint8Array;
  try {
    const ab = await upstream.arrayBuffer();
    mp3Bytes = new Uint8Array(ab);
  } catch {
    return NextResponse.json(
      { error: "tts_read_failed", message: "Failed to read Cartesia audio bytes." },
      { status: 502 },
    );
  }

  if (mp3Bytes.byteLength === 0) {
    return NextResponse.json(
      { error: "empty_stream", message: "Cartesia returned empty audio." },
      { status: 502 },
    );
  }

  const b64 = Buffer.from(mp3Bytes).toString("base64");
  const ndjsonLine = `${JSON.stringify({ result: { audioContent: b64 } })}\n`;
  setCached(cacheKey, ndjsonLine);

  return new Response(ndjsonLine, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "X-TTS-Provider": "cartesia",
      "X-TTS-Model": modelId,
      "X-TTS-Voice": voiceId,
      "Cache-Control": "no-store",
    },
  });
}
