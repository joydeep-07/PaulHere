export type ChatRole = "user" | "assistant";

export interface BackendConversationTurn {
  role: ChatRole;
  content: string;
}

export interface ChatApiSuccessResponse {
  success: true;
  reply: string;
}

export interface ChatApiFailureResponse {
  success: false;
  message?: string;
  error?: string;
}

export type ChatApiResponse = ChatApiSuccessResponse | ChatApiFailureResponse;

export class ChatApiError extends Error {
  status?: number;
  isTimeout?: boolean;
  isAborted?: boolean;

  constructor(
    message: string,
    options?: { status?: number; isTimeout?: boolean; isAborted?: boolean },
  ) {
    super(message);
    this.name = "ChatApiError";
    this.status = options?.status;
    this.isTimeout = options?.isTimeout;
    this.isAborted = options?.isAborted;
  }
}

/**
 * Base URL configured via env with fallback to the live Render deployment
 * (`https://paulhere-backend.onrender.com`).
 * Browser requests use the same-origin `/api/chat` Route Handler so CORS
 * works seamlessly across localhost and custom production domains.
 */
export const CHAT_API_BASE_URL = (
  process.env.NEXT_PUBLIC_CHAT_API_URL || "https://paulhere-backend.onrender.com"
).replace(/\/+$/, "");

const CHAT_PROXY_ENDPOINT = "/api/chat";
const REQUEST_TIMEOUT_MS = 45_000;
const COLD_START_HINT_MS = 4_200;

function extractReplyText(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;

  const record = data as Record<string, unknown>;
  if (typeof record.reply === "string" && record.reply.trim().length > 0) {
    return record.reply.trim();
  }
  if (typeof record.answer === "string" && record.answer.trim().length > 0) {
    return record.answer.trim();
  }
  if (typeof record.response === "string" && record.response.trim().length > 0) {
    return record.response.trim();
  }
  if (
    typeof record.message === "string" &&
    record.success === true &&
    record.message.trim().length > 0
  ) {
    return record.message.trim();
  }

  return null;
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;

  const record = data as Record<string, unknown>;
  if (typeof record.message === "string" && record.message.trim().length > 0) {
    return record.message.trim();
  }
  if (typeof record.error === "string" && record.error.trim().length > 0) {
    return record.error.trim();
  }

  return fallback;
}

/**
 * Silently pings the Render backend (`GET /`) via `/api/chat` to warm up
 * free-tier cold starts before the user sends a prompt.
 */
export async function wakeChatBackend(): Promise<boolean> {
  try {
    const res = await fetch(CHAT_PROXY_ENDPOINT, {
      method: "GET",
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface SendChatMessageOptions {
  message: string;
  conversation?: BackendConversationTurn[];
  signal?: AbortSignal;
  onSlowResponse?: () => void;
}

async function executeChatPost(
  message: string,
  conversation: BackendConversationTurn[],
  signal: AbortSignal,
): Promise<string> {
  const response = await fetch(CHAT_PROXY_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      conversation,
    }),
    signal,
  });

  const contentType = response.headers.get("content-type") || "";
  let payload: unknown = null;

  if (contentType.includes("application/json")) {
    payload = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => "");
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { message: text };
      }
    }
  }

  if (!response.ok) {
    const fallbackMsg =
      response.status >= 500
        ? "The AI backend is temporarily unavailable or waking up."
        : "Unable to process your request right now.";
    throw new ChatApiError(extractErrorMessage(payload, fallbackMsg), {
      status: response.status,
    });
  }

  if (
    payload &&
    typeof payload === "object" &&
    (payload as Record<string, unknown>).success === false
  ) {
    throw new ChatApiError(
      extractErrorMessage(payload, "The assistant could not generate a response."),
    );
  }

  const reply = extractReplyText(payload);
  if (!reply) {
    throw new ChatApiError(
      "Received an unexpected response format from the assistant.",
    );
  }

  return reply;
}

/**
 * Sends a prompt + conversation history to `paulhere-backend` (`POST /api/chat`),
 * notifies `onSlowResponse` during Render free-tier wakeups, and retries once
 * on transient 502/503/504 errors.
 */
export async function sendChatMessage(
  options: SendChatMessageOptions,
): Promise<string> {
  const trimmed = options.message.trim();
  if (!trimmed) {
    throw new ChatApiError("Please enter a message before sending.");
  }

  const conversation = (options.conversation ?? []).filter(
    (turn) =>
      (turn.role === "user" || turn.role === "assistant") &&
      typeof turn.content === "string" &&
      turn.content.trim().length > 0,
  );

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const slowHintId = setTimeout(() => {
    options.onSlowResponse?.();
  }, COLD_START_HINT_MS);

  const handleExternalAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timeoutId);
      clearTimeout(slowHintId);
      throw new ChatApiError("Request was cancelled.", { isAborted: true });
    }
    options.signal.addEventListener("abort", handleExternalAbort, { once: true });
  }

  try {
    try {
      return await executeChatPost(trimmed, conversation, controller.signal);
    } catch (firstErr) {
      if (
        firstErr instanceof ChatApiError &&
        firstErr.status &&
        [502, 503, 504].includes(firstErr.status) &&
        !controller.signal.aborted
      ) {
        options.onSlowResponse?.();
        await new Promise((r) => setTimeout(r, 1000));
        if (!controller.signal.aborted) {
          return await executeChatPost(trimmed, conversation, controller.signal);
        }
      }
      throw firstErr;
    }
  } catch (err) {
    if (err instanceof ChatApiError) {
      throw err;
    }

    if (err instanceof DOMException && err.name === "AbortError") {
      if (timedOut) {
        throw new ChatApiError(
          "The assistant took too long to respond while waking up.",
          { isTimeout: true },
        );
      }
      throw new ChatApiError("Request was cancelled.", { isAborted: true });
    }

    throw new ChatApiError(
      "Unable to reach the live AI backend right now.",
    );
  } finally {
    clearTimeout(timeoutId);
    clearTimeout(slowHintId);
    options.signal?.removeEventListener("abort", handleExternalAbort);
  }
}
