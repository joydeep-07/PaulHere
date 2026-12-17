"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Mic, MicOff, Plus, Sparkles } from "lucide-react";
import {
  MENTION_FILTERS,
  type MentionFilterConfig,
} from "@/data/portfolioChatbot";

interface ChatInputCapsuleProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (overrideText?: string) => void;
  loading: boolean;
  isListening: boolean;
  onToggleVoice: () => void;
}

/**
 * Floating pill-shaped input capsule driven by global CSS variables
 * (`--bg-input`, `--border-subtle`, `--shadow-input`, `--radius-pill`).
 */
export default function ChatInputCapsule({
  value,
  onChange,
  onSend,
  loading,
  isListening,
  onToggleVoice,
}: ChatInputCapsuleProps) {
  const [plusOpen, setPlusOpen] = useState(false);
  const [activeMentionIndex, setActiveMentionIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const hasText = value.trim().length > 0;

  const mentionQuery = useMemo(() => {
    const match = /(?:^|\s)@([a-zA-Z]*)$/.exec(value);
    return match ? match[1].toLowerCase() : null;
  }, [value]);

  const filteredMentions = useMemo(() => {
    if (mentionQuery === null) return [];
    return MENTION_FILTERS.filter(
      (item) =>
        item.tag.slice(1).toLowerCase().includes(mentionQuery) ||
        item.label.toLowerCase().includes(mentionQuery),
    );
  }, [mentionQuery]);

  const showMentionMenu =
    mentionQuery !== null && filteredMentions.length > 0 && !plusOpen;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(132, Math.max(24, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [value]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setPlusOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const insertMentionTag = (
    item: MentionFilterConfig,
    replaceTrailingAt = false,
  ) => {
    let nextValue: string;
    if (replaceTrailingAt) {
      nextValue = value.replace(/@([a-zA-Z]*)$/, `${item.tag} `);
    } else {
      const trimmedEnd = value.replace(/\s+$/, "");
      nextValue = trimmedEnd ? `${trimmedEnd} ${item.tag} ` : `${item.tag} `;
    }
    onChange(nextValue);
    setPlusOpen(false);
    setActiveMentionIndex(0);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasText || loading) return;
    onSend();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionMenu) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveMentionIndex((prev) => (prev + 1) % filteredMentions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveMentionIndex(
          (prev) =>
            (prev - 1 + filteredMentions.length) % filteredMentions.length,
        );
        return;
      }
      if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) {
        e.preventDefault();
        const chosen =
          filteredMentions[activeMentionIndex] ?? filteredMentions[0];
        if (chosen) {
          insertMentionTag(chosen, true);
        }
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setPlusOpen(false);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (hasText && !loading) {
        onSend();
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-2xl px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-5"
    >
      {/* `+` Quick Filter Popover */}
      <AnimatePresence>
        {plusOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            role="menu"
            aria-label="Quick context filters"
            style={{ boxShadow: "var(--shadow-popover)" }}
            className="absolute bottom-full left-3 z-40 mb-2.5 w-[calc(100%-1.5rem)] max-w-xs overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] p-1.5 backdrop-blur-xl sm:left-4"
          >
            <div className="px-2.5 py-1.5 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
              Quick Filters
            </div>
            {MENTION_FILTERS.map((item) => (
              <button
                key={item.tag}
                type="button"
                role="menuitem"
                onClick={() => insertMentionTag(item, false)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-hover)]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--chat-accent)]">
                      {item.tag}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      {item.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                    {item.description}
                  </p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live `@` Mention Autocomplete Popover */}
      <AnimatePresence>
        {showMentionMenu && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            role="listbox"
            aria-label="Mention suggestions"
            style={{ boxShadow: "var(--shadow-popover)" }}
            className="absolute bottom-full left-3 z-40 mb-2.5 w-[calc(100%-1.5rem)] max-w-sm overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] p-1.5 backdrop-blur-xl sm:left-4"
          >
            {filteredMentions.map((item, idx) => {
              const isHighlighted = idx === activeMentionIndex;
              return (
                <button
                  key={item.tag}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onClick={() => insertMentionTag(item, true)}
                  onMouseEnter={() => setActiveMentionIndex(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                    isHighlighted
                      ? "bg-[var(--chat-accent-soft)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Sparkles
                      size={13}
                      className="shrink-0 text-[var(--chat-accent)]"
                    />
                    <span className="font-mono text-xs font-semibold text-[var(--chat-accent)]">
                      {item.tag}
                    </span>
                    <span className="truncate text-xs text-[var(--text-muted)]">
                      {item.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Pill Input Capsule */}
      <form
        onSubmit={handleSubmit}
        style={{
          borderRadius: "var(--radius-pill)",
          boxShadow: "var(--shadow-input)",
        }}
        className="flex min-h-[58px] items-end gap-2 border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-2 backdrop-blur-xl transition-colors duration-200 focus-within:border-[var(--border-strong)] sm:min-h-[60px] sm:px-3"
      >
        {/* Left `+` Action Button */}
        <button
          type="button"
          onClick={() => setPlusOpen((prev) => !prev)}
          aria-expanded={plusOpen}
          aria-label="Open quick context filters"
          title="Quick filters (@projects, @skills, @experience, @contact)"
          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-all duration-200 hover:bg-[var(--bg-hover)] active:scale-95 ${
            plusOpen ? "rotate-45 bg-[var(--bg-hover)]" : ""
          }`}
        >
          <Plus size={20} strokeWidth={1.85} />
        </button>

        {/* Auto-expanding Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next === "\n" ? "" : next);
            setActiveMentionIndex(0);
          }}
          onKeyDown={handleKeyDown}
          disabled={loading}
          placeholder={
            isListening
              ? "Listening..."
              : loading
                ? "Thinking..."
                : "Try @ for more"
          }
          aria-label="Message Portfolio AI"
          className="my-auto max-h-[132px] min-h-[24px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-50"
        />

        {/* Right: Mic + Voice/Send Action Circle */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={isListening ? "Stop voice input" : "Voice input"}
            title={isListening ? "Stop listening" : "Voice input"}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-[var(--bg-hover)] active:scale-95 ${
              isListening
                ? "animate-pulse bg-[var(--google-red)]/15 text-[var(--google-red)]"
                : "text-[var(--icon-primary)] opacity-85 hover:opacity-100"
            }`}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          {hasText ? (
            <motion.button
              key="send-btn"
              type="submit"
              disabled={loading}
              initial={{ scale: 0.85, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15 }}
              aria-label="Send message"
              title="Send message"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-send-btn)] text-[var(--text-send-btn)] shadow-sm transition-all duration-150 hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowUp size={18} strokeWidth={2.3} />
            </motion.button>
          ) : (
            <motion.button
              key="voice-wave-btn"
              type="button"
              disabled={loading}
              onClick={onToggleVoice}
              initial={{ scale: 0.85, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15 }}
              aria-label={
                isListening ? "Stop voice session" : "Start voice input"
              }
              title={isListening ? "Stop voice session" : "Voice input"}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 active:scale-95 disabled:opacity-45 ${
                isListening
                  ? "bg-[var(--google-red)] text-white ring-2 ring-[var(--google-red)]/40"
                  : "bg-[var(--bg-voice-btn)] text-[var(--text-voice-btn)] ring-1 ring-[var(--border-subtle)] hover:opacity-90"
              }`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className={isListening ? "animate-pulse" : ""}
              >
                <path
                  d="M5.25 6.75V11.25M9 3.75V14.25M12.75 6.75V11.25"
                  stroke="currentColor"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                />
              </svg>
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
}
