"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  Check,
  Copy,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { PortfolioProjectCardData } from "@/data/portfolioChatbot";
import ChatMessageContent from "./ChatMessageContent";
import ProjectCard from "./ProjectCard";
import SparkleIcon from "./SparkleIcon";
import type { LoadingStage } from "@/hooks/usePortfolioChat";

export interface ChatThreadMessage {
  id: string;
  type: "user" | "ai";
  text: string;
  projectCards?: PortfolioProjectCardData[];
  source?: "live" | "local";
  isNew?: boolean;
  isError?: boolean;
}

interface ChatThreadProps {
  messages: ChatThreadMessage[];
  loading: boolean;
  loadingStage: LoadingStage;
  followUps: string[];
  copiedId: string | null;
  speakingId: string | null;
  onCopy: (id: string, text: string) => void;
  onRegenerate: () => void;
  onReadAloud: (id: string, text: string) => void;
  onSelectFollowUp: (prompt: string) => void;
  onMarkTyped: (id: string) => void;
}

const BOTTOM_THRESHOLD_PX = 44;

/**
 * Theme-aware active conversation thread with smart auto-scroll,
 * user bubbles, Render cold-start feedback, inline project cards, and follow-ups.
 */
export default function ChatThread({
  messages,
  loading,
  loadingStage,
  followUps,
  copiedId,
  speakingId,
  onCopy,
  onRegenerate,
  onReadAloud,
  onSelectFollowUp,
  onMarkTyped,
}: ChatThreadProps) {
  const [showScrollDown, setShowScrollDown] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const scrollRafRef = useRef<number | null>(null);
  const programmaticScrollRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const isAnyMessageTyping = messages.some((m) => m.type === "ai" && m.isNew);

  const stopAutoScrollAnimation = useCallback(() => {
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const isNearBottom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return true;
    return (
      el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD_PX
    );
  }, []);

  const scheduleSmoothBottomChase = useCallback(() => {
    if (!shouldAutoScrollRef.current) return;
    if (scrollRafRef.current !== null) return;

    const step = () => {
      const el = scrollContainerRef.current;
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
    const el = scrollContainerRef.current;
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

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const currentTop = el.scrollTop;
    const nearBottom = isNearBottom();

    if (nearBottom) {
      shouldAutoScrollRef.current = true;
      setShowScrollDown(false);
    } else {
      if (
        !programmaticScrollRef.current &&
        currentTop < lastScrollTopRef.current - 2
      ) {
        shouldAutoScrollRef.current = false;
        stopAutoScrollAnimation();
      }
      setShowScrollDown(!shouldAutoScrollRef.current && messages.length > 0);
    }

    programmaticScrollRef.current = false;
    lastScrollTopRef.current = currentTop;
  }, [isNearBottom, messages.length, stopAutoScrollAnimation]);

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (e.deltaY < 0) {
        const el = scrollContainerRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          shouldAutoScrollRef.current = false;
          stopAutoScrollAnimation();
        }
      }
    },
    [stopAutoScrollAnimation],
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    },
    [],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY;
      if (typeof currentY !== "number") return;

      if (currentY - touchStartYRef.current > 6) {
        const el = scrollContainerRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          shouldAutoScrollRef.current = false;
          stopAutoScrollAnimation();
        }
      }
    },
    [stopAutoScrollAnimation],
  );

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      if (shouldAutoScrollRef.current) {
        scheduleSmoothBottomChase();
      }
    });

    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [messages.length, scheduleSmoothBottomChase]);

  useEffect(() => {
    if (messages.length > 0) {
      shouldAutoScrollRef.current = true;
      scheduleSmoothBottomChase();
    }
  }, [messages.length, loading, scheduleSmoothBottomChase]);

  useEffect(() => {
    return () => stopAutoScrollAnimation();
  }, [stopAutoScrollAnimation]);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollContainerRef}
        data-lenis-prevent
        onScroll={handleScroll}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        className="h-full overflow-x-hidden overflow-y-auto overscroll-contain touch-pan-y px-4 pt-3 pb-6 sm:px-6"
      >
        <div
          ref={contentRef}
          className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-2"
        >
          {messages.map((item, idx) => {
            const isUser = item.type === "user";
            const isTyping = !isUser && Boolean(item.isNew);
            const isLatestAi = !isUser && idx === messages.length - 1;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex flex-col"
              >
                {isUser ? (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-3xl rounded-tr-md border border-[var(--border-subtle)] bg-[var(--bg-bubble-user)] px-4 py-2.5 text-[14.5px] leading-relaxed text-[var(--text-primary)] shadow-xs sm:max-w-[76%]">
                      <p className="break-words whitespace-pre-wrap">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <div className="mt-1 hidden shrink-0 sm:block">
                      <SparkleIcon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={
                          item.isError
                            ? "text-[var(--google-red)]"
                            : "text-[var(--text-primary)]"
                        }
                      >
                        <ChatMessageContent
                          content={item.text}
                          animateTypewriter={Boolean(item.isNew)}
                          onTypewriterProgress={scheduleSmoothBottomChase}
                          onTypewriterComplete={() => onMarkTyped(item.id)}
                        />
                      </div>

                      {/* Inline Project Cards */}
                      {item.projectCards &&
                        item.projectCards.length > 0 &&
                        !isTyping && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-3.5 grid grid-cols-1 gap-2.5"
                          >
                            {item.projectCards.map((proj) => (
                              <ProjectCard key={proj.id} project={proj} />
                            ))}
                          </motion.div>
                        )}

                      {/* Message Action Row */}
                      <div
                        aria-hidden={isTyping}
                        className={`-ml-1.5 mt-2 flex h-7 items-center gap-1 transition-all duration-300 ${
                          isTyping
                            ? "pointer-events-none translate-y-1 opacity-0 select-none"
                            : "pointer-events-auto translate-y-0 opacity-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onCopy(item.id, item.text)}
                          tabIndex={isTyping ? -1 : 0}
                          aria-label="Copy response"
                          title={copiedId === item.id ? "Copied" : "Copy"}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                        >
                          {copiedId === item.id ? (
                            <Check
                              size={14}
                              className="text-[var(--google-green)]"
                            />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>

                        {isLatestAi && (
                          <button
                            type="button"
                            onClick={onRegenerate}
                            tabIndex={isTyping ? -1 : 0}
                            aria-label="Regenerate response"
                            title="Regenerate"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                          >
                            <RotateCcw size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onReadAloud(item.id, item.text)}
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
                          className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)] ${
                            speakingId === item.id
                              ? "text-[var(--chat-accent)]"
                              : "text-[var(--icon-muted)] hover:text-[var(--icon-primary)]"
                          }`}
                        >
                          {speakingId === item.id ? (
                            <VolumeX size={14} />
                          ) : (
                            <Volume2 size={14} />
                          )}
                        </button>

                        {item.source && (
                          <span className="ml-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                            {item.source === "live"
                              ? "Live RAG + Portfolio"
                              : "Portfolio Knowledge"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Thinking / Cold-start Indicator */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 py-1"
            >
              <SparkleIcon size={20} animate />
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                <span>
                  {loadingStage === "waking"
                    ? "Waking up AI server on Render (cold start)..."
                    : "Thinking"}
                </span>
                <span className="inline-flex gap-1">
                  <span
                    className="h-1 w-1 animate-bounce rounded-full"
                    style={{ backgroundColor: "var(--google-blue)" }}
                  />
                  <span
                    className="h-1 w-1 animate-bounce rounded-full"
                    style={{
                      backgroundColor: "var(--chat-accent)",
                      animationDelay: "150ms",
                    }}
                  />
                  <span
                    className="h-1 w-1 animate-bounce rounded-full"
                    style={{
                      backgroundColor: "var(--google-red)",
                      animationDelay: "300ms",
                    }}
                  />
                </span>
              </div>
            </motion.div>
          )}

          {/* Follow-up Suggestion Chips */}
          {!loading && !isAnyMessageTyping && followUps.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1 sm:pl-8">
              {followUps.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => onSelectFollowUp(question)}
                  className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] shadow-xs transition-all duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] active:scale-[0.98]"
                >
                  {question}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Scroll-to-bottom button */}
      {showScrollDown && (
        <button
          type="button"
          onClick={scrollToBottomSmooth}
          aria-label="Scroll to bottom"
          title="Scroll to bottom"
          style={{ boxShadow: "var(--shadow-popover)" }}
          className="absolute bottom-3 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-popover)] text-[var(--icon-primary)] backdrop-blur-md transition-all hover:bg-[var(--bg-hover)] active:scale-95"
        >
          <ArrowDown size={15} />
        </button>
      )}
    </div>
  );
}
