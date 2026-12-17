"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  FolderKanban,
  Home,
  Mail,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import {
  MENTION_FILTERS,
  PORTFOLIO_PROFILE,
  type MentionFilterConfig,
  type SavedConversation,
} from "@/data/portfolioChatbot";
import SparkleIcon from "./SparkleIcon";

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
            className="absolute inset-0 z-40 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            aria-label="Chat history and portfolio navigation"
            style={{ boxShadow: "var(--shadow-popover)" }}
            className="absolute inset-y-0 left-0 z-50 flex w-[84%] max-w-[312px] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-drawer)] text-[var(--text-primary)] backdrop-blur-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3.5">
              <div className="flex items-center gap-2.5">
                <SparkleIcon size={22} />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    {PORTFOLIO_PROFILE.brandTitle}
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          backendStatus === "online"
                            ? "var(--google-green)"
                            : backendStatus === "waking"
                              ? "var(--google-yellow)"
                              : "var(--icon-muted)",
                      }}
                    />
                    {backendStatus === "online"
                      ? "Live API connected"
                      : backendStatus === "waking"
                        ? "Render waking / hybrid fallback"
                        : "Hybrid AI ready"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
              >
                <X size={17} />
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
                  <p className="rounded-xl px-2.5 py-2 text-xs text-[var(--text-muted)]">
                    No saved conversations yet.
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {conversations.map((conv) => {
                      const isActive = conv.id === activeConversationId;
                      return (
                        <li
                          key={conv.id}
                          className={`group flex items-center gap-1 rounded-xl transition-colors ${
                            isActive
                              ? "bg-[var(--chat-accent-soft)] text-[var(--text-primary)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectConversation(conv.id);
                              onClose();
                            }}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 px-2.5 py-2 text-left"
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
                            onClick={() => onDeleteConversation(conv.id)}
                            aria-label={`Delete ${conv.title}`}
                            title="Delete chat"
                            className="mr-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] opacity-75 transition-all hover:bg-[var(--bg-hover)] hover:text-[var(--google-red)] sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <Trash2 size={13} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Quick Context Filters */}
              <div>
                <p className="mb-2 px-2 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                  Quick Context
                </p>
                <div className="space-y-1">
                  {MENTION_FILTERS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => handleMentionClick(item)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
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

              {/* Portfolio Pages */}
            </div>
           
            {/* Footer – Portfolio Navigation */}
            <div className="border-t border-[var(--border-subtle)] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-[var(--text-muted)] uppercase">
                  Portfolio Pages
                </p>
              </div>

              <nav className="grid grid-cols-2 gap-2">
                {PORTFOLIO_LINKS.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className="group flex items-center gap-2.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2.5 text-xs font-medium text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    >
                      <Icon
                        size={14}
                        strokeWidth={1.8}
                        className="shrink-0 text-[var(--icon-muted)] transition-colors duration-200 group-hover:text-[var(--text-primary)]"
                      />

                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
