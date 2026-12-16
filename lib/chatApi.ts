export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  isError?: boolean;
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
 * Proxied through Next.js rewrites (`next.config.ts`) to
 * `https://paulhere-backend.onrender.com/api/chat` so browser requests work
 * cleanly across both localhost and production domains without CORS blocks.
 */
const CHAT_API_ENDPOINT =
  process.env.NEXT_PUBLIC_CHAT_API_URL || "/api/chat";

const REQUEST_TIMEOUT_MS = 45_000;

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
  if (typeof record.message === "string" && record.success === true && record.message.trim().length > 0) {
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
 * Sends a user prompt to the portfolio AI backend and returns the assistant's reply.
 */
export async function sendChatMessage(
  message: string,
  externalSignal?: AbortSignal,
): Promise<string> {
  const trimmed = message.trim();
  if (!trimmed) {
    throw new ChatApiError("Please enter a message before sending.");
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const handleExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new ChatApiError("Request was cancelled.", { isAborted: true });
    }
    externalSignal.addEventListener("abort", handleExternalAbort, { once: true });
  }

  try {
    const response = await fetch(CHAT_API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: trimmed }),
      signal: controller.signal,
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
          ? "The AI assistant is temporarily unavailable. Please try again in a moment."
          : "Unable to process your request right now. Please try again.";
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
        "Received an unexpected response format from the assistant. Please try again.",
      );
    }

    return reply;
  } catch (err) {
    if (err instanceof ChatApiError) {
      throw err;
    }

    if (err instanceof DOMException && err.name === "AbortError") {
      if (timedOut) {
        throw new ChatApiError(
          "The assistant took too long to respond (the server may be waking up). Please try again.",
          { isTimeout: true },
        );
      }
      throw new ChatApiError("Request was cancelled.", { isAborted: true });
    }

    throw new ChatApiError(
      "Unable to reach the assistant right now. Please check your connection and try again.",
    );
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", handleExternalAbort);
  }
}
