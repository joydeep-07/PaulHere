"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ChatApiError,
  sendChatMessage,
  wakeChatBackend,
  type BackendConversationTurn,
} from "@/lib/chatApi";
import {
  DEFAULT_FOLLOW_UPS,
  INITIAL_SAVED_CONVERSATIONS,
  buildLocalPortfolioContext,
  generatePortfolioReply,
  matchPortfolioProjects,
  type ContextModeId,
  type ModelModeId,
  type PortfolioProjectCardData,
  type SavedConversation,
} from "@/data/portfolioChatbot";

export type LoadingStage = "thinking" | "waking" | null;

export interface ReferenceChatMessage {
  id: string;
  type: "user" | "ai";
  text: string;
  projectCards?: PortfolioProjectCardData[];
  source?: "live" | "local";
  isNew?: boolean;
  isError?: boolean;
}

const STORAGE_KEY = "paulhere_portfolio_ai_history_v1";
const HISTORY_EVENT = "paulhere:portfolio-ai-history";

let cachedRawHistory: string | null | undefined;
let cachedParsedHistory: SavedConversation[] = [...INITIAL_SAVED_CONVERSATIONS];

function getHistorySnapshot(): SavedConversation[] {
  if (typeof window === "undefined") {
    return cachedParsedHistory;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRawHistory) {
      return cachedParsedHistory;
    }
    cachedRawHistory = raw;
    if (!raw) {
      cachedParsedHistory = [...INITIAL_SAVED_CONVERSATIONS];
      return cachedParsedHistory;
    }
    const parsed = JSON.parse(raw) as SavedConversation[];
    cachedParsedHistory = Array.isArray(parsed)
      ? parsed
      : [...INITIAL_SAVED_CONVERSATIONS];
    return cachedParsedHistory;
  } catch {
    return cachedParsedHistory;
  }
}

function getServerHistorySnapshot(): SavedConversation[] {
  return INITIAL_SAVED_CONVERSATIONS as SavedConversation[];
}

function subscribeHistory(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(HISTORY_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(HISTORY_EVENT, handler);
  };
}

function writeStoredConversations(next: SavedConversation[]): void {
  const sliced = next.slice(0, 20);
  try {
    const serialized = JSON.stringify(sliced);
    localStorage.setItem(STORAGE_KEY, serialized);
    cachedRawHistory = serialized;
    cachedParsedHistory = sliced;
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

function deriveConversationTitle(text: string): string {
  const cleaned = text.replace(/^@\w+\s*/i, "").trim() || text.trim();
  return cleaned.length > 42 ? `${cleaned.slice(0, 42).trim()}...` : cleaned;
}

function isUninformativeReply(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("information is not available") ||
    lower.includes("not found in the application knowledge") ||
    lower.includes("could not generate a response")
  );
}

export function usePortfolioChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [modelMode, setModelMode] = useState<ModelModeId>("auto");
  const [contextMode, setContextMode] = useState<ContextModeId>("chat");
  const conversations = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot,
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null,
  );
  const [messages, setMessages] = useState<ReferenceChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>(null);
  const [backendStatus, setBackendStatus] = useState<"unknown" | "online" | "waking">("unknown");
  const [followUps, setFollowUps] = useState<string[]>([]);

  const idCounterRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Pre-warm the Render free-tier backend on mount
  useEffect(() => {
    let active = true;
    void wakeChatBackend().then((ok) => {
      if (active) {
        setBackendStatus(ok ? "online" : "waking");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const persistConversations = useCallback((next: SavedConversation[]) => {
    writeStoredConversations(next);
  }, []);

  const nextId = useCallback((prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${Date.now()}-${idCounterRef.current}`;
  }, []);

  const markMessageTyped = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isNew: false } : m)),
    );
  }, []);

  const upsertConversation = useCallback(
    (
      convId: string,
      title: string,
      nextMessages: ReferenceChatMessage[],
      mode: ModelModeId,
      ctx: ContextModeId,
    ) => {
      const current = getHistorySnapshot();
      const serializedMessages = nextMessages.map((m) => ({
        id: m.id,
        type: m.type,
        text: m.text,
        projectCards: m.projectCards,
        source: m.source,
        isError: m.isError,
      }));
      const existingIdx = current.findIndex((c) => c.id === convId);
      const updatedEntry: SavedConversation = {
        id: convId,
        title,
        updatedAt: "Just now",
        modelMode: mode,
        contextMode: ctx,
        messages: serializedMessages,
      };
      const updated =
        existingIdx >= 0
          ? [updatedEntry, ...current.filter((c) => c.id !== convId)]
          : [updatedEntry, ...current];
      writeStoredConversations(updated);
    },
    [],
  );

  const sendMessage = useCallback(
    async (
      overrideText?: string,
      options?: { onSuccess?: (aiMsgId: string, aiText: string) => void },
    ) => {
      const text = (overrideText ?? message).trim();
      if (!text || loading) return;

      const convId = activeConversationId ?? nextId("conv");
      if (!activeConversationId) {
        setActiveConversationId(convId);
      }

      const userMessage: ReferenceChatMessage = {
        id: nextId("user"),
        type: "user",
        text,
      };

      const baseMessages = [
        ...messages.map((m) => (m.isNew ? { ...m, isNew: false } : m)),
        userMessage,
      ];
      setMessages(baseMessages);

      if (!overrideText) {
        setMessage("");
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setLoadingStage("thinking");

      const localPortfolioContext = buildLocalPortfolioContext({
        query: text,
        modelMode,
        contextMode,
      });

      const localFallback = generatePortfolioReply({
        query: text,
        modelMode,
        contextMode,
      });

      // Only surface project cards when the user's question relates to projects
      const matchedCards = matchPortfolioProjects(text, modelMode);

      // Normalize @mentions for backend RAG embedding search while preserving natural query
      const backendQuestion = text.replace(
        /@(projects|skills|experience|contact|resume)\b/gi,
        "$1",
      );

      const priorTurns: BackendConversationTurn[] = messages
        .filter((m) => !m.isError && m.text.trim().length > 0)
        .slice(-8)
        .map((m) => ({
          role: m.type === "user" ? "user" : "assistant",
          content: m.text,
        }));

      const conversationPayload: BackendConversationTurn[] = [
        {
          role: "user",
          content: localPortfolioContext,
        },
        {
          role: "assistant",
          content:
            "Understood. I will answer accurately using both the retrieved knowledge base and this up-to-date portfolio context.",
        },
        ...priorTurns,
      ];

      try {
        let aiText = "";
        let source: "live" | "local" = "live";

        try {
          const liveReply = await sendChatMessage({
            message: backendQuestion,
            conversation: conversationPayload,
            signal: controller.signal,
            onSlowResponse: () => {
              setLoadingStage("waking");
              setBackendStatus("waking");
            },
          });

          setBackendStatus("online");

          if (isUninformativeReply(liveReply)) {
            aiText = localFallback.text;
            source = "local";
          } else {
            aiText = liveReply;
            source = "live";
          }
        } catch (err) {
          if (err instanceof ChatApiError && err.isAborted) {
            return;
          }
          // Seamless dual-source fallback when Render is sleeping/unreachable
          setBackendStatus("waking");
          aiText = localFallback.text;
          source = "local";
        }

        const newAiMsgId = nextId("ai");
        const aiMessage: ReferenceChatMessage = {
          id: newAiMsgId,
          type: "ai",
          text: aiText,
          projectCards: matchedCards,
          source,
          isNew: true,
        };

        const fullThread = [...baseMessages, aiMessage];
        setFollowUps(
          localFallback.followUps ?? [...DEFAULT_FOLLOW_UPS].slice(0, 3),
        );
        setMessages(fullThread);

        const firstUserText =
          fullThread.find((m) => m.type === "user")?.text ?? text;
        upsertConversation(
          convId,
          deriveConversationTitle(firstUserText),
          fullThread,
          modelMode,
          contextMode,
        );

        options?.onSuccess?.(newAiMsgId, aiText);
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setLoading(false);
          setLoadingStage(null);
        }
      }
    },
    [
      message,
      loading,
      activeConversationId,
      messages,
      modelMode,
      contextMode,
      nextId,
      upsertConversation,
    ],
  );

  const regenerateLast = useCallback(
    (onSuccess?: (aiMsgId: string, aiText: string) => void) => {
      const lastUserMsg = [...messages]
        .reverse()
        .find((m) => m.type === "user");
      if (lastUserMsg) {
        void sendMessage(lastUserMsg.text, { onSuccess });
      }
    },
    [messages, sendMessage],
  );

  const clearChat = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setLoading(false);
    setLoadingStage(null);
    setActiveConversationId(null);
    setMessages([]);
    setFollowUps([]);
    setMessage("");
  }, []);

  const selectConversation = useCallback(
    (id: string) => {
      const found = conversations.find((c) => c.id === id);
      if (!found) return;
      abortControllerRef.current?.abort();
      setLoading(false);
      setLoadingStage(null);
      setActiveConversationId(found.id);
      setModelMode(found.modelMode);
      setContextMode(found.contextMode);
      setMessages(
        found.messages.map((m) => ({
          ...m,
          isNew: false,
        })),
      );
      setFollowUps([...DEFAULT_FOLLOW_UPS].slice(0, 3));
    },
    [conversations],
  );

  const deleteConversation = useCallback(
    (id: string) => {
      const next = conversations.filter((c) => c.id !== id);
      persistConversations(next);
      if (activeConversationId === id) {
        clearChat();
      }
    },
    [conversations, activeConversationId, persistConversations, clearChat],
  );

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    isOpen,
    setIsOpen,
    modelMode,
    setModelMode,
    contextMode,
    setContextMode,
    conversations,
    activeConversationId,
    selectConversation,
    deleteConversation,
    messages,
    message,
    setMessage,
    loading,
    loadingStage,
    backendStatus,
    followUps,
    sendMessage,
    regenerateLast,
    clearChat,
    markMessageTyped,
  };
}
