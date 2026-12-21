"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  FolderKanban,
  Home,
  Mail,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import {
  MENTION_FILTERS,
  PORTFOLIO_PROFILE,
  type MentionFilterConfig,
  type SavedConversation,
} from "@/data/portfolioChatbot";

interface ChatSidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: SavedConversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onNewChat: () => void;
  onQuickPrompt: (prompt: string) => void;
  backendStatus: "unknown" | "online" | "waking";
}

const PORTFOLIO_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "About", href: "/about", icon: User },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Contact", href: "/contact", icon: Mail },
] as const;

const ROW_HEIGHT = 36;
const ROW_GAP = 4; // matches gap-1
const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Theme-aware slide-over navigation, theme toggle, and chat history drawer.
 */
export default function ChatSidebarDrawer({
  isOpen,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onNewChat,
  onQuickPrompt,
  backendStatus,
}: ChatSidebarDrawerProps) {
  // Independent hover state for Recent Chats
  const [hoveredChatIndex, setHoveredChatIndex] = useState<number | null>(null);
  const [lastChatIndex, setLastChatIndex] = useState<number>(0);

  // Independent hover state for Quick Context
  const [hoveredContextIndex, setHoveredContextIndex] = useState<number | null>(
    null,
  );
  const [lastContextIndex, setLastContextIndex] = useState<number>(0);

  const isChatIndicatorVisible =
    hoveredChatIndex !== null &&
    hoveredChatIndex >= 0 &&
    hoveredChatIndex < conversations.length;

  const isContextIndicatorVisible =
    hoveredContextIndex !== null &&
    hoveredContextIndex >= 0 &&
    hoveredContextIndex < MENTION_FILTERS.length;

  const handleChatEnter = (index: number) => {
    setHoveredChatIndex(index);
    setLastChatIndex(index);
  };

  const handleContextEnter = (index: number) => {
    setHoveredContextIndex(index);
    setLastContextIndex(index);
  };

  const handleMentionClick = (item: MentionFilterConfig) => {
    onQuickPrompt(item.samplePrompt);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 z-40 bg-black/3 backdrop-blur-[3px]"
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            aria-label="Chat history and portfolio navigation"
            style={{ boxShadow: "var(--shadow-popover)" }}
            className="absolute inset-y-0 left-0 z-50 flex w-[84%] max-w-[312px] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] backdrop-blur-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-4 py-2">
              <div className="flex items-center gap-2.5">
                <img src="./ai.png" className="h-5" alt="" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    {PORTFOLIO_PROFILE.brandTitle}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
              >
                <ChevronLeft size={17} />
              </button>
            </div>

            {/* New Chat CTA */}
            <div className="p-3.5">
              <button
                type="button"
                onClick={() => {
                  onNewChat();
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-xs transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] active:scale-[0.99]"
              >
                <Plus size={16} className="text-[var(--chat-accent)]" />
                <span>New Chat</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              data-lenis-prevent
              className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3.5 pb-4"
            >
              {/* Recent Conversations */}
              <div>
                <p className="mb-2 px-2 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                  Recent Chats
                </p>
                {conversations.length === 0 ? (
                  <p className="rounded-sm px-2.5 py-2 text-xs text-[var(--text-muted)]">
                    No saved conversations yet.
                  </p>
                ) : (
                  <ul
                    className="relative flex flex-col gap-1"
                    onMouseLeave={() => setHoveredChatIndex(null)}
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={false}
                      animate={{
                        y: lastChatIndex * (ROW_HEIGHT + ROW_GAP),
                        opacity: isChatIndicatorVisible ? 1 : 0,
                      }}
                      transition={{
                        y: {
                          duration: isChatIndicatorVisible ? 0.24 : 0,
                          ease: SMOOTH_EASE,
                        },
                        opacity: { duration: 0.14, ease: "easeOut" },
                      }}
                      style={{ height: ROW_HEIGHT }}
                      className="pointer-events-none absolute inset-x-0 top-0 rounded-sm bg-[var(--bg-hover)] will-change-transform"
                    />

                    {conversations.map((conv, index) => {
                      const isActive = conv.id === activeConversationId;
                      return (
                        <li
                          key={conv.id}
                          onMouseEnter={() => handleChatEnter(index)}
                          className={`group relative z-10 flex h-[36px] items-center gap-1 rounded-sm transition-colors ${
                            isActive
                              ? "bg-[var(--chat-accent-soft)] text-[var(--text-primary)]"
                              : "text-[var(--text-secondary)]"
                          }`}
                        >
                          <button
                            type="button"
                            onFocus={() => handleChatEnter(index)}
                            onBlur={() => setHoveredChatIndex(null)}
                            onClick={() => {
                              onSelectConversation(conv.id);
                              onClose();
                            }}
                            className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 px-2.5 text-left"
                          >
                            <MessageSquare
                              size={14}
                              className={`shrink-0 ${
                                isActive
                                  ? "text-[var(--chat-accent)]"
                                  : "text-[var(--icon-muted)]"
                              }`}
                            />
                            <span className="truncate text-[13px] font-normal">
                              {conv.title}
                            </span>
                          </button>
                          <button
                            type="button"
                            onFocus={() => handleChatEnter(index)}
                            onBlur={() => setHoveredChatIndex(null)}
                            onClick={() => onDeleteConversation(conv.id)}
                            aria-label={`Delete ${conv.title}`}
                            title="Delete chat"
                            className="mr-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[var(--icon-muted)] opacity-75 transition-all hover:bg-[var(--bg-hover)] hover:text-[var(--google-red)] sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <Trash2 size={13} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Footer – Quick Context Filters */}
            <div className="border-t border-[var(--border-subtle)] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div>
                <p className="mb-2 px-2 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                  Quick Context
                </p>
                <div
                  className="relative flex flex-col gap-1"
                  onMouseLeave={() => setHoveredContextIndex(null)}
                >
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      y: lastContextIndex * (ROW_HEIGHT + ROW_GAP),
                      opacity: isContextIndicatorVisible ? 1 : 0,
                    }}
                    transition={{
                      y: {
                        duration: isContextIndicatorVisible ? 0.24 : 0,
                        ease: SMOOTH_EASE,
                      },
                      opacity: { duration: 0.14, ease: "easeOut" },
                    }}
                    style={{ height: ROW_HEIGHT }}
                    className="pointer-events-none absolute inset-x-0 top-0 rounded-sm bg-[var(--bg-hover)] will-change-transform"
                  />

                  {MENTION_FILTERS.map((item, index) => (
                    <button
                      key={item.tag}
                      type="button"
                      onMouseEnter={() => handleContextEnter(index)}
                      onFocus={() => handleContextEnter(index)}
                      onBlur={() => setHoveredContextIndex(null)}
                      onClick={() => handleMentionClick(item)}
                      className="group relative z-10 flex h-[36px] w-full cursor-pointer items-center justify-between rounded-sm px-2.5 text-left text-[13px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] active:scale-[0.995]"
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles
                          size={13}
                          className="text-[var(--chat-accent)]"
                        />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {item.tag}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
