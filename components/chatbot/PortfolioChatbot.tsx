"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Lottie } from "lottie-react";
import gsap from "gsap";
import {
  ArrowUp,
  Check,
  Circle,
  Copy,
  Mic,
  MicOff,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import meta from "./meta.json";
import ChatMessageContent from "./ChatMessageContent";
import { INITIAL_PROMPTS, usePortfolioChat } from "./usePortfolioChat";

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

const subscribeNoop = () => () => {};

function cleanTextForSpeech(text: string): string {
  if (!text) return "";
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    .replace(/[#*\_~>-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export default function PortfolioChatbot() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const {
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
  } = usePortfolioChat();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [mobilePanelStyle, setMobilePanelStyle] =
    useState<React.CSSProperties>({});

  const chatRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const isVoiceSubmittedRef = useRef(false);
  const latestMessageRef = useRef("");

  useEffect(() => {
    latestMessageRef.current = message;
  }, [message]);

  const scrollToBottom = useCallback(() => {
    if (!chatRef.current) return;
    chatRef.current.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, []);

  // Auto scroll & GSAP entry for AI response
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();

      const lastMsg = messages[messages.length - 1];
      if (lastMsg && lastMsg.type === "ai" && messageRefs.current[lastMsg.id]) {
        gsap.fromTo(
          messageRefs.current[lastMsg.id],
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
        );
      }
    }
  }, [messages, loading, scrollToBottom]);

  // Body scroll lock when open
  useEffect(() => {
    if (!mounted) return;
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, mounted]);

  // Keep mobile panel fitted to visualViewport when soft keyboard opens
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    const updateMobileViewport = () => {
      if (window.innerWidth >= 768) {
        setMobilePanelStyle({});
        return;
      }
      const vv = window.visualViewport;
      if (!vv) {
        setMobilePanelStyle({});
        return;
      }
      setMobilePanelStyle({
        height: `${Math.floor(vv.height)}px`,
        top: `${Math.floor(vv.offsetTop)}px`,
      });
    };

    updateMobileViewport();

    const vv = window.visualViewport;
    vv?.addEventListener("resize", updateMobileViewport);
    vv?.addEventListener("scroll", updateMobileViewport);
    window.addEventListener("resize", updateMobileViewport);

    return () => {
      vv?.removeEventListener("resize", updateMobileViewport);
      vv?.removeEventListener("scroll", updateMobileViewport);
      window.removeEventListener("resize", updateMobileViewport);
    };
  }, [isOpen]);

  // GSAP Open Animation (matches reference ChatAssistant.jsx)
  useEffect(() => {
    if (!mounted || !isOpen) return;

    const ctx = gsap.context(() => {
      gsap.to(triggerBtnRef.current, {
        scale: 0,
        opacity: 0,
        duration: 0.25,
        ease: "power2.in",
        pointerEvents: "none",
      });

      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
        pointerEvents: "auto",
      });

      gsap.fromTo(
        panelRef.current,
        {
          opacity: 0,
          scale: 0.95,
          y: 30,
          transformOrigin: "bottom right",
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: "back.out(1.2)",
          pointerEvents: "auto",
        },
      );
    });

    return () => ctx.revert();
  }, [isOpen, mounted]);

  const handleReadAloud = useCallback(
    (id: string, text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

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
      const premiumVoice = voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.includes("Natural") ||
            v.name.includes("Google") ||
            v.name.includes("Enhanced") ||
            v.name.includes("Premium")),
      );
      if (premiumVoice) {
        utterance.voice = premiumVoice;
      }

      utterance.pitch = 1.0;
      utterance.rate = 0.95;

      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId],
  );

  // GSAP Close Animation (matches reference ChatAssistant.jsx)
  const handleClose = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (typeof window !== "undefined") {
      window.speechSynthesis?.cancel();
    }
    recognitionRef.current?.stop();

    setSpeakingId(null);
    setIsListening(false);

    gsap.to(triggerBtnRef.current, {
      scale: 1,
      opacity: 1,
      duration: 0.3,
      ease: "back.out(1.5)",
      pointerEvents: "auto",
    });

    gsap.to(backdropRef.current, {
      opacity: 0,
      duration: 0.25,
      ease: "power2.in",
      pointerEvents: "none",
    });

    gsap.to(panelRef.current, {
      opacity: 0,
      scale: 0.95,
      y: 20,
      duration: 0.25,
      ease: "power2.in",
      pointerEvents: "none",
      onComplete: () => {
        setIsOpen(false);
      },
    });
  }, [setIsOpen]);

  // Escape key closes chat
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const resetSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = setTimeout(() => {
      recognitionRef.current?.stop();
    }, 3000);
  };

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

  const toggleVoiceInput = () => {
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

  const handleRegenerate = () => {
    regenerateLast((aiMsgId, aiText) => {
      if (isVoiceSubmittedRef.current) {
        handleReadAloud(aiMsgId, aiText);
        isVoiceSubmittedRef.current = false;
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    isVoiceSubmittedRef.current = false;
    triggerSend();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      isVoiceSubmittedRef.current = false;
      triggerSend();
    }
  };

  const handleClearChat = () => {
    if (typeof window !== "undefined") {
      window.speechSynthesis?.cancel();
    }
    setSpeakingId(null);
    clearChat();
  };

  if (!mounted) return null;

  return createPortal(
    <div className="w-full">
      {/* FLOATING TRIGGER BUTTON */}
      <button
        ref={triggerBtnRef}
        onClick={() => setIsOpen(true)}
        type="button"
        aria-label="Open Chat"
        className="group fixed bottom-20 right-5 z-[9997] flex h-14 w-14 items-center justify-center rounded-full shadow-[var(--accent-primary)]/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-[var(--accent-primary)]/40 active:scale-95 md:bottom-8 md:right-8 cursor-pointer"
      >
        <Lottie
          src={meta}
          loop
          autoplay
          className="h-14 w-14 md:h-12 md:w-12"
        />
      </button>

      {/* BACKDROP */}
      <div
        ref={backdropRef}
        className="fixed inset-0 z-[9998] bg-black/40 backdrop-blur-sm opacity-0 pointer-events-none md:bg-transparent md:backdrop-blur-none"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* MAIN PANEL */}
      <div
        ref={panelRef}
        role="dialog"
        aria-label="Paul's Assistant"
        style={mobilePanelStyle}
        className="
          fixed z-[9999]
          top-0 left-0
          h-[100dvh] w-[100dvw]
          flex flex-col
          overflow-hidden
          opacity-0 pointer-events-none
          bg-[var(--bg-main)]
          text-[var(--text-main)]
          shadow-2xl
          rounded-none
          md:top-auto
          md:left-auto
          md:bottom-8
          md:right-8
          md:h-[650px]
          md:w-[680px]
          md:rounded-2xl
          md:border
          md:border-[var(--border-light)]
        "
      >
        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between border-b border-[var(--border-light)] px-5 py-3.5 bg-[var(--bg-secondary)]">
          <div className="flex items-center">
            <div>
              <h2 className="text-xl heading-font tracking-wide">
                <span className="text-[var(--accent-primary)]">Paul&apos;s</span>{" "}
                Assistant
              </h2>

              <div className="flex items-center gap-2">
                <span className="text-[3vw] md:text-sm heading-font font-medium opacity-60">
                  Created by Paul
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                type="button"
                aria-label="Clear chat"
                title="Clear conversation"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-light)] bg-black/5 text-opacity-60 transition-colors hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10"
              >
                <Trash2 size={14} />
              </button>
            )}

            <button
              onClick={handleClose}
              type="button"
              aria-label="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-light)] bg-black/5 text-opacity-60 transition-colors hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        {/* SCROLLABLE CHAT AREA */}
        <div
          ref={chatRef}
          data-lenis-prevent
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y px-4 py-4 md:px-6 md:py-6"
        >
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col justify-between gap-6">
              {/* Greeting - Top */}
              <div className="space-y-1 pt-10 md:pt-0">
                <h1 className="flex items-center gap-2 text-[8vw] md:text-4xl font-light text-[var(--text-main)] heading-font">
                  Hi there!
                </h1>

                <p className="text-lg md:text-xl font-light text-[var(--text-main)] opacity-60">
                  How can I help you today?
                </p>
              </div>

              {/* Questions - Bottom */}
              <div className="flex flex-wrap items-center gap-2">
                {INITIAL_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      isVoiceSubmittedRef.current = false;
                      triggerSend(item.prompt);
                    }}
                    className="flex w-fit max-w-full shrink-0 items-center rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)] px-4 py-3 text-left transition-all duration-200 hover:bg-black/5 active:scale-[0.99] dark:hover:bg-white/5"
                  >
                    <span className="mr-2 text-xs font-semibold text-[var(--text-main)]">
                      {item.title}
                    </span>

                    <span className="text-xs font-normal text-[var(--text-main)] opacity-50">
                      {item.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {messages.map((item) => {
                const isUser = item.type === "user";

                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      messageRefs.current[item.id] = el;
                    }}
                    className="group relative flex flex-col gap-2"
                  >
                    <div
                      className={`flex gap-3 ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`text-sm leading-relaxed ${
                          isUser
                            ? "max-w-[85%] md:max-w-[80%] rounded-2xl rounded-tr-xs border border-[var(--border-light)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-main)] shadow-sm"
                            : `max-w-[90%] py-1 ${
                                item.isError
                                  ? "text-[var(--google-red)]"
                                  : "text-[var(--text-main)]"
                              }`
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap break-words">
                            {item.text}
                          </p>
                        ) : (
                          <ChatMessageContent
                            content={item.text}
                            animateTypewriter={Boolean(item.isNew)}
                            onTypewriterComplete={() => markMessageTyped(item.id)}
                          />
                        )}
                      </div>
                    </div>

                    {!isUser && (
                      <div className="ml-0 flex items-center gap-3 pt-1 text-xs text-[var(--text-main)] opacity-60">
                        <button
                          onClick={() => handleCopy(item.id, item.text)}
                          type="button"
                          aria-label="Copy response"
                          className="flex items-center gap-1 transition-colors hover:opacity-100"
                        >
                          {copiedId === item.id ? (
                            <Check size={14} className="text-emerald-500" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>

                        <button
                          onClick={handleRegenerate}
                          type="button"
                          aria-label="Regenerate response"
                          className="transition-colors hover:opacity-100"
                        >
                          <RotateCcw size={14} />
                        </button>

                        <button
                          onClick={() => handleReadAloud(item.id, item.text)}
                          type="button"
                          aria-label={
                            speakingId === item.id ? "Stop reading" : "Read aloud"
                          }
                          className={`transition-colors ${
                            speakingId === item.id
                              ? "text-[var(--accent-primary)] opacity-100"
                              : "hover:opacity-100"
                          }`}
                        >
                          {speakingId === item.id ? (
                            <VolumeX size={14} />
                          ) : (
                            <Volume2 size={14} />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {!loading && followUps.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex flex-wrap gap-2">
                    {followUps.map((question, index) => (
                      <button
                        key={`${index}-${question}`}
                        type="button"
                        onClick={() => {
                          isVoiceSubmittedRef.current = false;
                          triggerSend(question);
                        }}
                        className="rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)] px-4 py-2 text-xs font-medium text-[var(--text-main)] transition-all hover:bg-black/5 active:scale-95 dark:hover:bg-white/5"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[var(--text-main)] opacity-50">
                  <span>Thinking</span>

                  <div className="flex items-center gap-1">
                    <span className="h-1 w-1 animate-bounce rounded-full bg-current" />
                    <span
                      className="h-1 w-1 animate-bounce rounded-full bg-current"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="h-1 w-1 animate-bounce rounded-full bg-current"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="shrink-0 bg-[var(--bg-main)] p-3 md:p-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <form
            onSubmit={handleSubmit}
            className="relative flex min-h-[100px] md:min-h-[110px] flex-col justify-between rounded-2xl border border-[var(--border-light)] bg-[var(--bg-secondary)] p-3 md:p-4 transition-all duration-200 focus-within:border-[var(--accent-primary)]/50"
          >
            <textarea
              ref={textareaRef}
              rows={2}
              value={message}
              onChange={(e) => {
                const next = e.target.value;
                setMessage(next === "\n" ? "" : next);
              }}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder={loading ? "AI is processing..." : "Ask me anything ..."}
              aria-label="Ask Paul's Assistant"
              className="w-full resize-none bg-transparent text-base md:text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-main)] placeholder:opacity-40 disabled:opacity-50"
            />

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-3 text-[var(--text-main)] opacity-50">
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className={`transition-opacity hover:opacity-100 ${
                    isListening ? "text-red-500 opacity-100 animate-pulse" : ""
                  }`}
                  aria-label="Voice Input"
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                <button
                  type="button"
                  onClick={handleClearChat}
                  className="transition-opacity hover:opacity-100"
                  aria-label="Clear conversation"
                  title="Clear conversation"
                >
                  <Circle size={18} />
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || !message.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black shadow-md transition-all duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100 dark:bg-white dark:text-black"
              >
                <ArrowUp size={16} strokeWidth={2.5} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}
