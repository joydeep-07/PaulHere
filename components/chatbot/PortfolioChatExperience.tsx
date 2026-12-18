"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import ChatHeader from "./ChatHeader";
import ChatInputCapsule from "./ChatInputCapsule";
import ChatSidebarDrawer from "./ChatSidebarDrawer";
import ChatThread from "./ChatThread";
import EmptyHeroState from "./EmptyHeroState";
import ModeTogglePills from "./ModeTogglePills";
import StarterPrompts from "./StarterPrompts";
import { usePortfolioChat } from "./usePortfolioChat";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function cleanTextForSpeech(text: string): string {
  if (!text) return "";
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_~>-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface PortfolioChatExperienceProps {
  variant?: "fullpage" | "modal";
  onCloseModal?: () => void;
  expandHref?: string;
}

/**
 * Theme-aware Portfolio AI Chatbot experience driven entirely by semantic CSS
 * variables in `globals.css` (`--bg-main`, `--mesh-glow-*`, `--text-*`, etc.).
 */
export default function PortfolioChatExperience({
  variant = "fullpage",
  onCloseModal,
  expandHref,
}: PortfolioChatExperienceProps) {
  const {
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
  } = usePortfolioChat();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isVoiceSubmittedRef = useRef(false);
  const latestMessageRef = useRef("");

  useEffect(() => {
    latestMessageRef.current = message;
  }, [message]);

  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      if (typeof window !== "undefined") {
        window.speechSynthesis?.cancel();
      }
    };
  }, []);

  const handleReadAloud = useCallback(
    (id: string, text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }

      if (speakingId === id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }

      window.speechSynthesis.cancel();
      const cleanText = cleanTextForSpeech(text);
      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.includes("Natural") ||
            v.name.includes("Google") ||
            v.name.includes("Enhanced") ||
            v.name.includes("Premium")),
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      utterance.pitch = 1.0;
      utterance.rate = 0.96;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId],
  );

  const triggerSend = useCallback(
    (overrideText?: string) => {
      void sendMessage(overrideText, {
        onSuccess: (aiMsgId, aiText) => {
          if (isVoiceSubmittedRef.current) {
            handleReadAloud(aiMsgId, aiText);
            isVoiceSubmittedRef.current = false;
          }
        },
      });
    },
    [sendMessage, handleReadAloud],
  );

  const resetSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = setTimeout(() => {
      recognitionRef.current?.stop();
    }, 3000);
  };

  const handleToggleVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.info("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      resetSilenceTimer();
    };

    recognition.onresult = (event) => {
      let currentTranscript = "";
      for (let i = 0; i < event.results.length; i++) {
        currentTranscript += event.results[i][0].transcript;
      }
      setMessage(currentTranscript);
      resetSilenceTimer();
    };

    recognition.onerror = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      setIsListening(false);
    };

    recognition.onend = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      setIsListening(false);

      const spokenText = latestMessageRef.current.trim();
      if (spokenText) {
        isVoiceSubmittedRef.current = true;
        triggerSend(spokenText);
        setMessage("");
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleNewChat = () => {
    if (typeof window !== "undefined") {
      window.speechSynthesis?.cancel();
    }
    setSpeakingId(null);
    clearChat();
  };

  const handleRegenerate = () => {
    regenerateLast((aiMsgId, aiText) => {
      if (isVoiceSubmittedRef.current) {
        handleReadAloud(aiMsgId, aiText);
        isVoiceSubmittedRef.current = false;
      }
    });
  };

  const isEmpty = messages.length === 0;

  return (
    <div
      className={`${jakarta.className} portfolio-chat-surface relative flex flex-col overflow-hidden bg-[var(--bg-main)] text-[var(--text-primary)] antialiased transition-colors duration-300 selection:bg-[var(--chat-accent-soft)] selection:text-[var(--text-primary)] ${
        variant === "fullpage" ? "h-[100dvh] w-full" : "h-full w-full"
      }`}
    >
      {/* Theme-aware Empty-State Crisp Sky-Blue (Light) / Rich Dark-Blue (Dark) Gradient */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden transition-opacity duration-500 ${
          isEmpty ? "opacity-100" : "opacity-0"
        }`}
      >
       
        {/* Primary radial wash rising from lower-right / bottom */}
        <div
          className="absolute inset-x-0 bottom-0 h-[62%] transition-all duration-500"
          style={{
            background:
              "radial-gradient(110% 85% at 72% 108%, var(--mesh-glow-primary) 0%, var(--mesh-glow-secondary) 38%, transparent 78%)",
          }}
        />
        {/* Secondary muted bloom on lower-left */}
        <div
          className="absolute -bottom-24 left-[-10%] h-[360px] w-[75%] rounded-full blur-3xl transition-all duration-500"
          style={{
            background:
              "radial-gradient(circle, var(--mesh-glow-secondary) 0%, transparent 74%)",
          }}
        />
        {/* Tertiary focal bloom behind input capsule on lower-right */}
        <div
          className="absolute right-[-8%] -bottom-20 h-[380px] w-[70%] rounded-full blur-3xl transition-all duration-500"
          style={{
            background:
              "radial-gradient(circle, var(--mesh-glow-tertiary) 0%, transparent 76%)",
          }}
        />
      </div>

      {/* Slide-over Navigation & Chat History Drawer */}
      <ChatSidebarDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={selectConversation}
        onDeleteConversation={deleteConversation}
        onNewChat={handleNewChat}
        backendStatus={backendStatus}
        onQuickPrompt={(prompt) => {
          isVoiceSubmittedRef.current = false;
          triggerSend(prompt);
        }}
      />

      {/* Top Header Bar */}
      <ChatHeader
        selectedMode={modelMode}
        onSelectMode={setModelMode}
        onToggleDrawer={() => setDrawerOpen((prev) => !prev)}
        onNewChat={handleNewChat}
        hasMessages={!isEmpty}
        onClose={onCloseModal}
        expandHref={expandHref}
      />

      {/* Main Content Area: Empty Hero vs Active Conversation */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {isEmpty ? (
            <EmptyHeroState key="empty-hero" />
          ) : (
            <ChatThread
              key="active-thread"
              messages={messages}
              loading={loading}
              loadingStage={loadingStage}
              followUps={followUps}
              copiedId={copiedId}
              speakingId={speakingId}
              onCopy={handleCopy}
              onRegenerate={handleRegenerate}
              onReadAloud={handleReadAloud}
              onSelectFollowUp={(prompt) => {
                isVoiceSubmittedRef.current = false;
                triggerSend(prompt);
              }}
              onMarkTyped={markMessageTyped}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Dock: Starter Prompts + Mode Toggle Pills (empty state) + Floating Capsule */}
      <div className="relative z-20 shrink-0 pt-1">
        <AnimatePresence>
          {isEmpty && (
            <div key="empty-dock">
              <StarterPrompts
                contextMode={contextMode}
                disabled={loading}
                onSelectPrompt={(prompt) => {
                  isVoiceSubmittedRef.current = false;
                  triggerSend(prompt);
                }}
              />
              <ModeTogglePills value={contextMode} onChange={setContextMode} />
            </div>
          )}
        </AnimatePresence>

        <ChatInputCapsule
          value={message}
          onChange={setMessage}
          onSend={(override) => {
            isVoiceSubmittedRef.current = false;
            triggerSend(override);
          }}
          loading={loading}
          isListening={isListening}
          onToggleVoice={handleToggleVoice}
        />
      </div>
    </div>
  );
}
