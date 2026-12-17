"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChatApiError, sendChatMessage } from "@/lib/chatApi";

export interface ReferenceChatMessage {
  id: string;
  type: "user" | "ai";
  text: string;
  isNew?: boolean;
  isError?: boolean;
}

export interface InitialPromptItem {
  title: string;
  subtitle: string;
  prompt: string;
}

export const INITIAL_PROMPTS: readonly InitialPromptItem[] = [
  {
    title: "Skills & Expertise",
    subtitle: "View your core skills",
    prompt: "What are your core technical skills and expertise?",
  },
  {
    title: "Work Experience",
    subtitle: "See past experience",
    prompt: "Can you share your work experience?",
  },
  {
    title: "Projects",
    subtitle: "Explore notable projects",
    prompt: "What notable projects have you built?",
  },
  {
    title: "Contact & Collaboration",
    subtitle: "How can we work together?",
    prompt: "How can I contact you or collaborate with you?",
  },
];

const BASIC_FOLLOW_UPS: readonly string[] = [
  "Who is Joydeep?",
  "How can I download the resume?",
  "What technology does Joydeep use?",
  "What projects has Joydeep built?",
  "What is Joydeep's experience?",
  "How can I contact Joydeep?",
  "What does Joydeep specialize in?",
  "What is Joydeep's GitHub profile?",
  "What is Joydeep's portfolio?",
  "What is Joydeep currently studying?",
  "Where is Joydeep located?",
  "Is Joydeep available for work?",
];

function shuffleArray<T>(array: readonly T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generateDynamicFollowUps(): string[] {
  return shuffleArray(BASIC_FOLLOW_UPS).slice(0, 3);
}

export function usePortfolioChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ReferenceChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [followUps, setFollowUps] = useState<string[]>([]);

  const idCounterRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const nextId = useCallback((prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  }, []);

  const markMessageTyped = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isNew: false } : m)),
    );
  }, []);

  const sendMessage = useCallback(
    async (
      overrideText?: string,
      options?: { onSuccess?: (aiMsgId: string, aiText: string) => void },
    ) => {
      const text = (overrideText ?? message).trim();
      if (!text || loading) return;

      const userMessage: ReferenceChatMessage = {
        id: nextId("user"),
        type: "user",
        text,
      };

      setMessages((prev) => [
        ...prev.map((m) => (m.isNew ? { ...m, isNew: false } : m)),
        userMessage,
      ]);
      if (!overrideText) {
        setMessage("");
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);

      try {
        const aiText = await sendChatMessage(text, controller.signal);
        const newAiMsgId = nextId("ai");

        setFollowUps(generateDynamicFollowUps());
        setMessages((prev) => [
          ...prev,
          {
            id: newAiMsgId,
            type: "ai",
            text: aiText,
            isNew: true,
          },
        ]);

        options?.onSuccess?.(newAiMsgId, aiText);
      } catch (err) {
        if (err instanceof ChatApiError && err.isAborted) {
          return;
        }
        const fallbackError =
          err instanceof Error
            ? err.message
            : "Sorry, I couldn't connect to the AI server.";
        const newAiMsgId = nextId("ai-err");

        setFollowUps(generateDynamicFollowUps());
        setMessages((prev) => [
          ...prev,
          {
            id: newAiMsgId,
            type: "ai",
            text: fallbackError,
            isNew: true,
            isError: true,
          },
        ]);

        options?.onSuccess?.(newAiMsgId, fallbackError);
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setLoading(false);
        }
      }
    },
    [message, loading, nextId],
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
    setMessages([]);
    setFollowUps([]);
    setMessage("");
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    isOpen,
    setIsOpen,
    messages,
    message,
    setMessage,
    loading,
    followUps,
    sendMessage,
    regenerateLast,
    clearChat,
    markMessageTyped,
  };
}
