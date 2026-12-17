"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Lottie } from "lottie-react";
import gsap from "gsap";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Circle,
  Copy,
  MessageSquarePlus,
  Mic,
  MicOff,
  RotateCcw,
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
const BOTTOM_THRESHOLD_PX = 40;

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
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [mobilePanelStyle, setMobilePanelStyle] =
    useState<React.CSSProperties>({});

  const chatRef = useRef<HTMLDivElement>(null);
  const messagesContentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isVoiceSubmittedRef = useRef(false);
  const latestMessageRef = useRef("");

  // Intelligent auto-scroll state
  const shouldAutoScrollRef = useRef(true);
  const scrollRafRef = useRef<number | null>(null);
  const programmaticScrollRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const isAnyMessageTyping = messages.some((m) => m.type === "ai" && m.isNew);

  useEffect(() => {
    latestMessageRef.current = message;
  }, [message]);

  const stopAutoScrollAnimation = useCallback(() => {
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const isNearBottom = useCallback(() => {
    const el = chatRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD_PX;
  }, []);

  const scheduleSmoothBottomChase = useCallback(() => {
    if (!shouldAutoScrollRef.current) return;
    if (scrollRafRef.current !== null) return;

    const step = () => {
      const el = chatRef.current;
      if (!el || !shouldAutoScrollRef.current) {
        scrollRafRef.current = null;
        return;
      }

      const target = Math.max(0, el.scrollHeight - el.clientHeight);
      const diff = target - el.scrollTop;

      if (diff <= 1) {
        programmaticScrollRef.current = true;
        el.scrollTop = target;
        lastScrollTopRef.current = el.scrollTop;
        scrollRafRef.current = null;
        return;
      }

      programmaticScrollRef.current = true;
      el.scrollTop += Math.max(1, diff * 0.28);
      lastScrollTopRef.current = el.scrollTop;
      scrollRafRef.current = requestAnimationFrame(step);
    };

    scrollRafRef.current = requestAnimationFrame(step);
  }, []);

  const scrollToBottomSmooth = useCallback(() => {
    const el = chatRef.current;
    if (!el) return;
    shouldAutoScrollRef.current = true;
    setShowScrollDown(false);
    stopAutoScrollAnimation();
    programmaticScrollRef.current = true;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth",
    });
  }, [stopAutoScrollAnimation]);

  const handleChatScroll = useCallback(() => {
    const el = chatRef.current;
    if (!el) return;

    const currentTop = el.scrollTop;
    const nearBottom = isNearBottom();

    if (nearBottom) {
      shouldAutoScrollRef.current = true;
      setShowScrollDown(false);
    } else {
      if (!programmaticScrollRef.current && currentTop < lastScrollTopRef.current - 2) {
        shouldAutoScrollRef.current = false;
        stopAutoScrollAnimation();
      }
      setShowScrollDown(!shouldAutoScrollRef.current && messages.length > 0);
    }

    programmaticScrollRef.current = false;
    lastScrollTopRef.current = currentTop;
  }, [isNearBottom, messages.length, stopAutoScrollAnimation]);

  const handleChatWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (e.deltaY < 0) {
        const el = chatRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          shouldAutoScrollRef.current = false;
          stopAutoScrollAnimation();
        }
      }
    },
    [stopAutoScrollAnimation],
  );

  const handleChatTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    },
    [],
  );

  const handleChatTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY;
      if (typeof currentY !== "number") return;

      // Finger moving down means user is scrolling upward through older messages
      if (currentY - touchStartYRef.current > 6) {
        const el = chatRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          shouldAutoScrollRef.current = false;
          stopAutoScrollAnimation();
        }
      }
    },
    [stopAutoScrollAnimation],
  );

  // Observe message list growth (progressive typing, Markdown blocks, follow-ups)
  useEffect(() => {
    const contentEl = messagesContentRef.current;
    if (!contentEl || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      if (shouldAutoScrollRef.current) {
        scheduleSmoothBottomChase();
      }
    });

    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [messages.length, scheduleSmoothBottomChase]);

  // Keep bottom-aligned when user sends a new message or loading indicator appears
  useEffect(() => {
    if (messages.length > 0 && shouldAutoScrollRef.current) {
      scheduleSmoothBottomChase();
    }
  }, [messages.length, loading, scheduleSmoothBottomChase]);

  useEffect(() => {
    return () => stopAutoScrollAnimation();
  }, [stopAutoScrollAnimation]);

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

  // GSAP Open Animation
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
          scale: 0.96,
          y: 24,
          transformOrigin: "bottom right",
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.36,
          ease: "power3.out",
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

  // GSAP Close Animation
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
      scale: 0.96,
      y: 16,
      duration: 0.22,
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
      shouldAutoScrollRef.current = true;
      setShowScrollDown(false);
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
    shouldAutoScrollRef.current = true;
    setShowScrollDown(false);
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
    stopAutoScrollAnimation();
    shouldAutoScrollRef.current = true;
    setShowScrollDown(false);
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
        className="group fixed bottom-20 right-5 z-[9997] flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-[var(--accent-primary)]/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-[var(--accent-primary)]/40 active:scale-95 md:bottom-8 md:right-8"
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
        className="pointer-events-none fixed inset-0 z-[9998] bg-black/40 opacity-0 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none"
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
          md:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.18)]
          dark:md:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.55)]
        "
      >
        {/* HEADER */}
        <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-[var(--border-light)]/80 bg-[var(--bg-main)]/95 px-5 py-3.5 backdrop-blur-md">
          <div className="flex flex-col">
            <h2 className="heading-font text-xl leading-tight tracking-wide">
              <span className="text-[var(--accent-primary)]">Paul&apos;s</span>{" "}
              Assistant
            </h2>
            <span className="heading-font text-xs font-medium text-[var(--text-secondary)] opacity-65">
              Created by Paul
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <div className="group/newchat relative">
                <button
                  onClick={handleClearChat}
                  type="button"
                  aria-label="New Chat"
                  title="New Chat"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)]/70 transition-colors duration-200 hover:bg-black/[0.06] hover:text-[var(--text-main)] active:scale-95 dark:hover:bg-white/[0.08]"
                >
                  <MessageSquarePlus size={16} strokeWidth={1.85} />
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-full right-0 mt-1.5 whitespace-nowrap rounded-lg border border-[var(--border-light)] bg-[var(--bg-secondary)] px-2 py-1 text-[11px] font-medium text-[var(--text-main)] opacity-0 shadow-sm transition-opacity duration-150 group-hover/newchat:opacity-100"
                >
                  New Chat
                </span>
              </div>
            )}

            <button
              onClick={handleClose}
              type="button"
              aria-label="Close chat"
              title="Close"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)]/70 transition-colors duration-200 hover:bg-black/[0.06] hover:text-[var(--text-main)] active:scale-95 dark:hover:bg-white/[0.08]"
            >
              <X size={16} strokeWidth={1.85} />
            </button>
          </div>
        </header>

        {/* SCROLLABLE CHAT AREA */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={chatRef}
            data-lenis-prevent
            onScroll={handleChatScroll}
            onWheel={handleChatWheel}
            onTouchStart={handleChatTouchStart}
            onTouchMove={handleChatTouchMove}
            className="h-full overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y px-4 py-5 md:px-6 md:py-6"
          >
            {messages.length === 0 ? (
              <div className="flex min-h-full flex-col justify-between gap-8">
                {/* Greeting - Top */}
                <div className="space-y-1.5 pt-8 md:pt-2">
                  <h1 className="heading-font text-3xl font-light tracking-tight text-[var(--text-main)] md:text-4xl">
                    Hi there!
                  </h1>
                  <p className="text-base font-light text-[var(--text-secondary)] opacity-70 md:text-lg">
                    How can I help you today?
                  </p>
                </div>

                {/* Suggested Prompts - Bottom */}
                <div className="flex flex-wrap items-center gap-2">
                  {INITIAL_PROMPTS.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        isVoiceSubmittedRef.current = false;
                        triggerSend(item.prompt);
                      }}
                      className="flex w-fit max-w-full shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)]/85 px-4 py-2.5 text-left transition-all duration-200 hover:border-[var(--accent-primary)]/40 hover:bg-[var(--bg-secondary)] active:scale-[0.99]"
                    >
                      <span className="text-xs font-semibold text-[var(--text-main)]">
                        {item.title}
                      </span>
                      <span className="text-xs font-normal text-[var(--text-secondary)] opacity-60">
                        {item.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div ref={messagesContentRef} className="space-y-5 pb-3">
                {messages.map((item) => {
                  const isUser = item.type === "user";
                  const isTyping = !isUser && Boolean(item.isNew);

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col"
                    >
                      <div
                        className={`flex ${
                          isUser ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={
                            isUser
                              ? "max-w-[85%] rounded-2xl rounded-tr-sm border border-[var(--border-light)]/80 bg-[var(--bg-secondary)] px-4 py-2.5 text-[14px] leading-relaxed text-[var(--text-main)] md:max-w-[78%]"
                              : `w-full py-0.5 md:max-w-[94%] ${
                                  item.isError
                                    ? "text-[var(--google-red)]"
                                    : "text-[var(--text-main)]"
                                }`
                          }
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap break-words">
                              {item.text}
                            </p>
                          ) : (
                            <ChatMessageContent
                              content={item.text}
                              animateTypewriter={Boolean(item.isNew)}
                              onTypewriterProgress={scheduleSmoothBottomChase}
                              onTypewriterComplete={() =>
                                markMessageTyped(item.id)
                              }
                            />
                          )}
                        </div>
                      </div>

                      {!isUser && (
                        <div
                          aria-hidden={isTyping}
                          className={`-ml-1.5 mt-1.5 flex h-7 items-center gap-1 transition-all duration-300 ease-out ${
                            isTyping
                              ? "pointer-events-none translate-y-1 opacity-0 select-none"
                              : "pointer-events-auto translate-y-0 opacity-100"
                          }`}
                        >
                          <button
                            onClick={() => handleCopy(item.id, item.text)}
                            type="button"
                            tabIndex={isTyping ? -1 : 0}
                            aria-label="Copy response"
                            title={copiedId === item.id ? "Copied" : "Copy"}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--text-main)]/55 transition-colors duration-200 hover:bg-black/[0.06] hover:text-[var(--text-main)] dark:hover:bg-white/[0.08]"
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
                            tabIndex={isTyping ? -1 : 0}
                            aria-label="Regenerate response"
                            title="Regenerate"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--text-main)]/55 transition-colors duration-200 hover:bg-black/[0.06] hover:text-[var(--text-main)] dark:hover:bg-white/[0.08]"
                          >
                            <RotateCcw size={14} />
                          </button>

                          <button
                            onClick={() => handleReadAloud(item.id, item.text)}
                            type="button"
                            tabIndex={isTyping ? -1 : 0}
                            aria-label={
                              speakingId === item.id
                                ? "Stop reading"
                                : "Read aloud"
                            }
                            title={
                              speakingId === item.id
                                ? "Stop reading"
                                : "Read aloud"
                            }
                            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors duration-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] ${
                              speakingId === item.id
                                ? "text-[var(--accent-primary)] opacity-100"
                                : "text-[var(--text-main)]/55 hover:text-[var(--text-main)]"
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

                {!loading && !isAnyMessageTyping && followUps.length > 0 && (
                  <div className="pt-1 transition-opacity duration-300 ease-out">
                    <div className="flex flex-wrap gap-2">
                      {followUps.map((question, index) => (
                        <button
                          key={`${index}-${question}`}
                          type="button"
                          onClick={() => {
                            isVoiceSubmittedRef.current = false;
                            triggerSend(question);
                          }}
                          className="cursor-pointer rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)]/85 px-3.5 py-1.5 text-xs font-medium text-[var(--text-main)] transition-all duration-200 hover:border-[var(--accent-primary)]/40 hover:bg-[var(--bg-secondary)] active:scale-[0.98]"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="flex items-center gap-2 py-1 text-xs text-[var(--text-secondary)] opacity-70">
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

          {/* SUBTLE SCROLL-TO-BOTTOM PILL WHEN USER SCROLLS UP */}
          {showScrollDown && (
            <button
              type="button"
              onClick={scrollToBottomSmooth}
              aria-label="Scroll to bottom"
              title="Scroll to bottom"
              className="absolute bottom-3 left-1/2 z-10 flex h-8 w-8 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-main)]/95 text-[var(--text-main)]/80 shadow-sm backdrop-blur-sm transition-all duration-200 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)] active:scale-95"
            >
              <ArrowDown size={15} />
            </button>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="shrink-0 bg-[var(--bg-main)] px-3 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-4 md:pb-4">
          <form
            onSubmit={handleSubmit}
            className="relative flex min-h-[96px] flex-col justify-between rounded-2xl border border-[var(--border-light)] bg-[var(--bg-secondary)]/85 px-3.5 pt-3 pb-2.5 transition-colors duration-200 focus-within:border-[var(--accent-primary)]/50 focus-within:bg-[var(--bg-secondary)] md:min-h-[104px] md:px-4 md:pt-3.5 md:pb-3"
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
              placeholder={
                loading ? "AI is processing..." : "Ask me anything..."
              }
              aria-label="Ask Paul's Assistant"
              className="w-full resize-none bg-transparent text-base leading-relaxed text-[var(--text-main)] outline-none placeholder:text-[var(--text-secondary)] placeholder:opacity-45 disabled:opacity-50 md:text-sm"
            />

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  title={isListening ? "Stop voice input" : "Voice input"}
                  className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] ${
                    isListening
                      ? "animate-pulse text-red-500"
                      : "text-[var(--text-main)]/55 hover:text-[var(--text-main)]"
                  }`}
                  aria-label="Voice Input"
                >
                  {isListening ? <MicOff size={17} /> : <Mic size={17} />}
                </button>

                <button
                  type="button"
                  onClick={handleClearChat}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)]/55 transition-colors duration-200 hover:bg-black/[0.06] hover:text-[var(--text-main)] dark:hover:bg-white/[0.08]"
                  aria-label="New Chat"
                  title="New Chat"
                >
                  <Circle size={17} />
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || !message.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--text-main)] text-[var(--bg-main)] transition-all duration-200 hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 disabled:active:scale-100"
              >
                <ArrowUp size={16} strokeWidth={2.4} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}
