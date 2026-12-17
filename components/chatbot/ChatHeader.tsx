"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Maximize2, TextPen, X } from "lucide-react";
import meAvatar from "@/app/assets/images/me.jpeg";
import ThemeToggle from "@/components/ThemeToggle";
import {
  CHAT_MODEL_OPTIONS,
  PORTFOLIO_PROFILE,
  type ModelModeId,
} from "@/data/portfolioChatbot";

interface ChatHeaderProps {
  selectedMode: ModelModeId;
  onSelectMode: (mode: ModelModeId) => void;
  onToggleDrawer: () => void;
  onNewChat: () => void;
  hasMessages: boolean;
  onClose?: () => void;
  expandHref?: string;
}

/**
 * Top bar matching both Light & Dark screenshots using global CSS variables:
 * Left: two-line menu button + Portfolio AI model selector dropdown
 * Right: New Chat compose icon + circular portfolio avatar (+ optional expand/close)
 */
export default function ChatHeader({
  selectedMode,
  onSelectMode,
  onToggleDrawer,
  onNewChat,
  hasMessages,
  onClose,
  expandHref,
}: ChatHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  const activeOption =
    CHAT_MODEL_OPTIONS.find((opt) => opt.id === selectedMode) ??
    CHAT_MODEL_OPTIONS[0];

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setAvatarOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <header className="relative z-30 flex shrink-0 items-center justify-between px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 sm:px-5 sm:pt-4">
      {/* LEFT: Hamburger + Model Selector */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onToggleDrawer}
          aria-label="Toggle navigation drawer"
          title="Menu & chat history"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-95"
        >
          <svg
            width="18"
            height="14"
            viewBox="0 0 18 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M1.5 3.5H16.5M1.5 10.5H16.5"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            className="flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-left transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-[0.99]"
          >
            <span className="text-[16px] font-medium tracking-[-0.01em] text-[var(--text-primary)] sm:text-[17px]">
              {PORTFOLIO_PROFILE.brandTitle}
            </span>
            <span className="text-[14px] font-normal text-[var(--text-muted)]">
              {activeOption.shortLabel}
            </span>
            <ChevronDown
              size={14}
              className={`text-[var(--icon-muted)] transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                role="listbox"
                aria-label="Assistant Mode"
                style={{ boxShadow: "var(--shadow-popover)" }}
                className="absolute top-full left-0 z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] p-1.5 backdrop-blur-xl"
              >
                <div className="px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
                  Response Mode
                </div>
                {CHAT_MODEL_OPTIONS.map((opt) => {
                  const isSelected = opt.id === selectedMode;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onSelectMode(opt.id);
                        setDropdownOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? "bg-[var(--chat-accent-soft)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[var(--text-primary)]">
                            {opt.label}
                          </span>
                          {opt.badge && (
                            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-[var(--text-muted)]">
                          {opt.description}
                        </p>
                      </div>
                      {isSelected && (
                        <Check
                          size={15}
                          className="mt-0.5 shrink-0 text-[var(--chat-accent)]"
                        />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* RIGHT: New Chat + Optional Expand + Avatar + Optional Close */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={onNewChat}
          aria-label="New Chat"
          title={hasMessages ? "New Chat" : "Reset Conversation"}
          className="group relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-95"
        >
          <TextPen size={20} />
        </button>

        {expandHref && (
          <Link
            href={expandHref}
            aria-label="Open full-page AI view"
            title="Open full page"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)] sm:flex"
          >
            <Maximize2 size={19} />
          </Link>
        )}

        <div ref={avatarRef} className="relative">
          <button
            type="button"
            onClick={() => setAvatarOpen((prev) => !prev)}
            aria-label="Portfolio profile and theme"
            title={`${PORTFOLIO_PROFILE.ownerName} — ${PORTFOLIO_PROFILE.role}`}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-1 ring-[var(--border-strong)] transition-transform duration-150 hover:scale-105 hover:ring-[var(--chat-accent)] active:scale-95"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={meAvatar.src}
              alt={PORTFOLIO_PROFILE.ownerName}
              className="h-full w-full object-cover"
            />
          </button>

          <AnimatePresence>
            {avatarOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                style={{ boxShadow: "var(--shadow-popover)" }}
                className="absolute top-full right-0 z-50 mt-2 w-64 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] p-3.5 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={meAvatar.src}
                      alt={PORTFOLIO_PROFILE.ownerName}
                      className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[var(--border-subtle)]"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {PORTFOLIO_PROFILE.ownerName}
                      </p>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {PORTFOLIO_PROFILE.role}
                      </p>
                    </div>
                  </div>
                  <ThemeToggle className="border border-[var(--border-subtle)]/50 bg-[var(--bg-secondary)]/50" />
                </div>

                <p className="mt-2.5 rounded-sm border border-[var(--border-subtle)]/50 bg-[var(--bg-secondary)]/50 px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {PORTFOLIO_PROFILE.availability}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  <Link
                    href="/about"
                    onClick={() => setAvatarOpen(false)}
                    className="rounded-sm border border-[var(--border-subtle)]/50 bg-[var(--bg-secondary)]/50 px-3 py-1.5 text-center text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    About
                  </Link>
                  <a
                    href={PORTFOLIO_PROFILE.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setAvatarOpen(false)}
                    className="rounded-sm bg-[var(--chat-accent-soft)]/50 px-3 py-1.5 text-center text-xs font-medium text-[var(--chat-accent)] transition-opacity hover:opacity-85"
                  >
                    Resume
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Portfolio AI"
            title="Close"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)] active:scale-95"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
