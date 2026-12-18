import { connection, NextResponse } from "next/server";

const RAW_BACKEND_URL =
  process.env.NEXT_PUBLIC_CHAT_API_URL ||
  process.env.CHAT_API_URL ||
  "https://paulhere-backend.onrender.com";

const BACKEND_BASE_URL = RAW_BACKEND_URL.replace(/\/+$/, "").replace(
  /\/api\/chat$/i,
  "",
);

const OFFICIAL_SITE_ORIGIN = "https://paul-here.vercel.app";
const OFFICIAL_SITE_URL = `${OFFICIAL_SITE_ORIGIN}/`;
const LEGACY_PORTFOLIO_NETLIFY_RE =
  /(?:https?:\/\/)?(?:www\.)?(?:paulhere|paul-here|joydeep-?paul)\.netlify\.app(\/(?:[^\s)\]>]*[^\s)\]>.,;!?])?)?/gi;

/**
 * Rewrites legacy portfolio Netlify URLs returned by the external RAG knowledge base
 * to the official Vercel deployment URL (`https://paul-here.vercel.app/`).
 */
function replaceLegacyPortfolioUrls(value: string): string {
  return value.replace(LEGACY_PORTFOLIO_NETLIFY_RE, (_match, suffix?: string) =>
    suffix ? `${OFFICIAL_SITE_ORIGIN}${suffix}` : OFFICIAL_SITE_URL,
  );
}

function sanitizeUpstreamPayload(payload: unknown): unknown {
  if (!payload || typeof payload !== "object") return payload;
  const record = payload as Record<string, unknown>;
  const next: Record<string, unknown> = { ...record };

  for (const key of ["reply", "answer", "response", "message"] as const) {
    const val = next[key];
    if (typeof val === "string") {
      next[key] = replaceLegacyPortfolioUrls(val);
    }
  }

  return next;
}

const CHAT_TIMEOUT_MS = 45_000;
const HEALTH_TIMEOUT_MS = 8_000;

/**
 * Health & Render wakeup probe (`GET https://paulhere-backend.onrender.com/`).
 */
export async function GET() {
  await connection();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    const data = await res.json().catch(() => null);
    return NextResponse.json(
      {
        success: res.ok,
        status: res.ok ? "online" : "waking",
        backend: data,
      },
      { status: res.ok ? 200 : 503 },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        status: "waking",
        message: "Backend server is waking up or unreachable.",
      },
      { status: 503 },
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Same-origin proxy for `POST https://paulhere-backend.onrender.com/api/chat`
 * avoiding CORS blocks across localhost and production domains.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const record =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const message =
    typeof record.message === "string" ? record.message.trim() : "";
  const conversation = Array.isArray(record.conversation)
    ? record.conversation
    : [];

  if (!message) {
    return NextResponse.json(
      { success: false, message: "Message is required" },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  try {
    const upstream = await fetch(`${BACKEND_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        conversation,
      }),
      cache: "no-store",
      signal: controller.signal,
    });

    const text = await upstream.text();
    let payload: unknown = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = { success: upstream.ok, message: text };
    }

    return NextResponse.json(
      sanitizeUpstreamPayload(payload) ?? { success: false },
      {
        status: upstream.status,
      },
    );
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === "AbortError";
    return NextResponse.json(
      {
        success: false,
        message: isAbort
          ? "Backend request timed out while waking up on Render."
          : "Unable to connect to the Portfolio AI backend.",
      },
      { status: isAbort ? 504 : 502 },
    );
  } finally {
    clearTimeout(timer);
  }
}
