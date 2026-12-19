"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import {
  decodeHtmlEntities,
  normalizeMarkdownResponse,
  resolveSafeLink,
} from "@/lib/chatMarkdown";

function CodeBlockCard({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-3 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          aria-label="Copy code snippet"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          {copied ? (
            <>
              <Check size={12} className="text-[var(--google-green)]" />
              <span className="text-[var(--google-green)]">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

type TableAlignment = "left" | "center" | "right";

type InlineNode =
  | { type: "text"; value: string }
  | { type: "break" }
  | { type: "code"; value: string }
  | { type: "bold"; children: InlineNode[] }
  | { type: "italic"; children: InlineNode[] }
  | { type: "strikethrough"; children: InlineNode[] }
  | {
      type: "link";
      href: string;
      title?: string;
      kind: "internal-route" | "hash" | "mailto" | "tel" | "external";
      children: InlineNode[];
    };

interface ListItemNode {
  lines: InlineNode[][];
  checked?: boolean;
  subBlocks: BlockNode[];
}

type BlockNode =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] }
  | { type: "paragraph"; lines: InlineNode[][] }
  | { type: "unordered-list"; items: ListItemNode[] }
  | { type: "ordered-list"; start: number; items: ListItemNode[] }
  | { type: "code-block"; language: string; code: string }
  | { type: "blockquote"; blocks: BlockNode[] }
  | {
      type: "table";
      alignments: TableAlignment[];
      headers: InlineNode[][];
      rows: InlineNode[][][];
    }
  | { type: "hr" };

interface ReferenceDef {
  href: string;
  title?: string;
}

type ReferenceMap = Map<string, ReferenceDef>;

const LINK_CLASS =
  "font-medium text-[var(--chat-accent)] underline decoration-[var(--chat-accent)]/40 underline-offset-2 transition-opacity hover:opacity-80";

const ESCAPABLE_CHAR_RE = /[\\`*_{}[\]()#+\-.!~|<>]/;
const EMAIL_AT_POS_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const BARE_URL_AT_POS_RE = /^(?:https?:\/\/|www\.)[^\s<>]+/i;
const INLINE_HTML_BREAK_RE = /^<br\s*\/?>/i;
const INLINE_HTML_ANCHOR_RE =
  /^<a\s+[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/i;
const INLINE_HTML_TAG_RE = /^<(strong|b|em|i|code|del|s)>([\s\S]*?)<\/\1>/i;

function isWordChar(ch: string | undefined): boolean {
  return Boolean(ch && /[a-zA-Z0-9]/.test(ch));
}

function normalizeRefKey(label: string): string {
  return label.trim().replace(/\s+/g, " ").toLowerCase();
}

function extractClosingTitle(rawDestAndTitle: string): {
  rawHref: string;
  title?: string;
} {
  const trimmed = rawDestAndTitle.trim();
  if (!trimmed) return { rawHref: "" };

  // Angle-bracketed destination: `<https://example.com/a b> "Optional title"`
  if (trimmed.startsWith("<")) {
    const closeAngle = trimmed.indexOf(">");
    if (closeAngle > 0) {
      const dest = trimmed.slice(0, closeAngle + 1);
      const rest = trimmed.slice(closeAngle + 1).trim();
      const titleMatch = /^(?:"([^"]*)"|'([^']*)')$/.exec(rest);
      return {
        rawHref: dest,
        title: titleMatch ? (titleMatch[1] ?? titleMatch[2]) : undefined,
      };
    }
  }

  // Standard destination with optional quoted title: `https://example.com "Title"`
  const titleMatch = /\s+(?:"([^"]*)"|'([^']*)')\s*$/.exec(trimmed);
  if (titleMatch) {
    return {
      rawHref: trimmed.slice(0, titleMatch.index).trim(),
      title: titleMatch[1] ?? titleMatch[2],
    };
  }

  return { rawHref: trimmed };
}

function findMatchingBracket(
  text: string,
  openIndex: number,
  openChar: string,
  closeChar: string,
): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") {
      // Skip inline code spans so brackets/parens inside code don't confuse matching
      let tickLen = 0;
      while (i + tickLen < text.length && text[i + tickLen] === "`") tickLen++;
      const closeTick = text.indexOf("`".repeat(tickLen), i + tickLen);
      if (closeTick !== -1) {
        i = closeTick + tickLen - 1;
        continue;
      }
      i += tickLen - 1;
      continue;
    }
    if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function trimTrailingUrlPunctuation(rawUrl: string): string {
  let url = rawUrl;
  while (url.length > 0) {
    const last = url[url.length - 1];
    if (/[.,;:!?'"`]/.test(last)) {
      url = url.slice(0, -1);
      continue;
    }
    if (last === ")") {
      const opens = (url.match(/\(/g) || []).length;
      const closes = (url.match(/\)/g) || []).length;
      if (closes > opens) {
        url = url.slice(0, -1);
        continue;
      }
    }
    if (last === "]") {
      const opens = (url.match(/\[/g) || []).length;
      const closes = (url.match(/\]/g) || []).length;
      if (closes > opens) {
        url = url.slice(0, -1);
        continue;
      }
    }
    if (last === "}") {
      const opens = (url.match(/\{/g) || []).length;
      const closes = (url.match(/\}/g) || []).length;
      if (closes > opens) {
        url = url.slice(0, -1);
        continue;
      }
    }
    break;
  }
  return url;
}

function findClosingDelimiter(
  text: string,
  startIndex: number,
  delimiter: string,
  boundarySafe: boolean,
): number {
  const len = delimiter.length;
  for (let i = startIndex; i <= text.length - len; i++) {
    if (text[i] === "\\") {
      i++;
      continue;
    }
    if (text[i] === "`") {
      let tickLen = 0;
      while (i + tickLen < text.length && text[i + tickLen] === "`") tickLen++;
      const closeTick = text.indexOf("`".repeat(tickLen), i + tickLen);
      if (closeTick !== -1) {
        i = closeTick + tickLen - 1;
        continue;
      }
      i += tickLen - 1;
      continue;
    }
    if (text.startsWith(delimiter, i)) {
      const prev = i > 0 ? text[i - 1] : undefined;
      const next = i + len < text.length ? text[i + len] : undefined;
      // Don't close immediately after whitespace
      if (!prev || /\s/.test(prev)) continue;
      // For single `*` / `_`, don't consume part of a `**` / `__` run
      if (
        len === 1 &&
        (prev === delimiter || next === delimiter)
      ) {
        continue;
      }
      // For `**` / `__`, if we hit a triple-run like `***` at the end of `**bold *italic***`,
      // skip one char so the inner italic closes first and outer bold closes cleanly on the last two.
      if (
        len === 2 &&
        next === delimiter[0] &&
        prev !== delimiter[0]
      ) {
        const inner = text.slice(startIndex, i);
        const singleChar = delimiter[0];
        const singleCount = inner.split("").filter((c, idx) => {
          if (c !== singleChar) return false;
          const b = idx > 0 ? inner[idx - 1] : undefined;
          const a = idx + 1 < inner.length ? inner[idx + 1] : undefined;
          return b !== singleChar && a !== singleChar;
        }).length;
        if (singleCount % 2 === 1) {
          continue;
        }
      }
      if (boundarySafe && isWordChar(next)) continue;
      return i;
    }
  }
  return -1;
}

function appendTextNode(nodes: InlineNode[], value: string) {
  if (!value) return;
  const last = nodes[nodes.length - 1];
  if (last && last.type === "text") {
    last.value += value;
  } else {
    nodes.push({ type: "text", value });
  }
}

function buildLinkNode(
  label: string,
  rawHref: string,
  title: string | undefined,
  refs: ReferenceMap,
  allowAutoLink: boolean,
): InlineNode | null {
  const safe = resolveSafeLink(rawHref);
  const labelNodes = parseInlineTokens(label, refs, false);
  if (!safe) {
    return labelNodes.length > 0
      ? null
      : { type: "text", value: label };
  }
  const children: InlineNode[] =
    labelNodes.length > 0
      ? labelNodes
      : [{ type: "text", value: safe.href }];
  if (!allowAutoLink && children.length === 0) return null;
  return {
    type: "link",
    href: safe.href,
    title: title ? decodeHtmlEntities(title) : undefined,
    kind: safe.kind,
    children,
  };
}

function parseInlineTokens(
  text: string,
  refs: ReferenceMap,
  allowLinks = true,
): InlineNode[] {
  const nodes: InlineNode[] = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    // 1. Backslash escape
    if (ch === "\\" && i + 1 < text.length && ESCAPABLE_CHAR_RE.test(text[i + 1])) {
      appendTextNode(nodes, text[i + 1]);
      i += 2;
      continue;
    }

    // 2. Multi-backtick inline code span
    if (ch === "`") {
      let tickLen = 0;
      while (i + tickLen < text.length && text[i + tickLen] === "`") tickLen++;
      const fence = "`".repeat(tickLen);
      let searchFrom = i + tickLen;
      let found = -1;
      while (searchFrom < text.length) {
        const candidate = text.indexOf(fence, searchFrom);
        if (candidate === -1) break;
        const after = text[candidate + tickLen];
        const before = text[candidate - 1];
        if (after !== "`" && before !== "`") {
          found = candidate;
          break;
        }
        searchFrom = candidate + 1;
      }
      if (found !== -1) {
        let codeValue = text.slice(i + tickLen, found);
        if (
          codeValue.length >= 2 &&
          codeValue.startsWith(" ") &&
          codeValue.endsWith(" ") &&
          codeValue.trim().length > 0
        ) {
          codeValue = codeValue.slice(1, -1);
        }
        nodes.push({ type: "code", value: codeValue });
        i = found + tickLen;
        continue;
      }
      appendTextNode(nodes, fence);
      i += tickLen;
      continue;
    }

    // 3. Markdown image syntax `![alt](url)` -> safe clickable link (preserves exact UI layout)
    if (allowLinks && ch === "!" && text[i + 1] === "[") {
      const closeBracket = findMatchingBracket(text, i + 1, "[", "]");
      if (closeBracket !== -1 && text[closeBracket + 1] === "(") {
        const closeParen = findMatchingBracket(text, closeBracket + 1, "(", ")");
        if (closeParen !== -1) {
          const alt = text.slice(i + 2, closeBracket).trim();
          const { rawHref, title } = extractClosingTitle(
            text.slice(closeBracket + 2, closeParen),
          );
          const linkNode = buildLinkNode(
            alt || "View image",
            rawHref,
            title,
            refs,
            allowLinks,
          );
          if (linkNode) {
            nodes.push(linkNode);
          } else {
            appendTextNode(nodes, decodeHtmlEntities(alt));
          }
          i = closeParen + 1;
          continue;
        }
      }
    }

    // 4. Inline & reference links: `[label](url "title")`, `[label][ref]`, `[label][]`, `[label]`
    if (allowLinks && ch === "[") {
      const closeBracket = findMatchingBracket(text, i, "[", "]");
      if (closeBracket !== -1) {
        const rawLabel = text.slice(i + 1, closeBracket);

        // Inline link `[label](destination "title")`
        if (text[closeBracket + 1] === "(") {
          const closeParen = findMatchingBracket(text, closeBracket + 1, "(", ")");
          if (closeParen !== -1) {
            const { rawHref, title } = extractClosingTitle(
              text.slice(closeBracket + 2, closeParen),
            );
            const linkNode = buildLinkNode(rawLabel, rawHref, title, refs, true);
            if (linkNode) {
              nodes.push(linkNode);
            } else {
              nodes.push(...parseInlineTokens(rawLabel, refs, false));
            }
            i = closeParen + 1;
            continue;
          }
        }

        // Reference link `[label][ref]` or collapsed `[label][]`
        if (text[closeBracket + 1] === "[") {
          const closeRef = findMatchingBracket(text, closeBracket + 1, "[", "]");
          if (closeRef !== -1) {
            const refKey = normalizeRefKey(
              text.slice(closeBracket + 2, closeRef) || rawLabel,
            );
            const def = refs.get(refKey);
            if (def) {
              const linkNode = buildLinkNode(
                rawLabel,
                def.href,
                def.title,
                refs,
                true,
              );
              if (linkNode) {
                nodes.push(linkNode);
                i = closeRef + 1;
                continue;
              }
            }
          }
        }

        // Shortcut reference link `[label]` (only if explicitly defined)
        const shortcutDef = refs.get(normalizeRefKey(rawLabel));
        if (shortcutDef) {
          const linkNode = buildLinkNode(
            rawLabel,
            shortcutDef.href,
            shortcutDef.title,
            refs,
            true,
          );
          if (linkNode) {
            nodes.push(linkNode);
            i = closeBracket + 1;
            continue;
          }
        }
      }
    }

    // 5. Safe inline HTML (`<br>`, `<a href="...">`, `<strong>`, `<em>`, `<code>`, `<del>`, `<s>`) & autolinks
    if (ch === "<") {
      const rest = text.slice(i);

      const brMatch = INLINE_HTML_BREAK_RE.exec(rest);
      if (brMatch) {
        nodes.push({ type: "break" });
        i += brMatch[0].length;
        continue;
      }

      if (allowLinks) {
        // Angle-bracket autolinks: `<https://...>`, `<mailto:...>`, `<user@domain.com>`
        const autoMatch = /^<((?:https?:\/\/|mailto:|tel:)[^>\s]+)>/i.exec(rest);
        if (autoMatch) {
          const rawHref = autoMatch[1];
          const safe = resolveSafeLink(rawHref);
          if (safe) {
            const displayLabel = rawHref.replace(/^mailto:/i, "").replace(/^tel:/i, "");
            nodes.push({
              type: "link",
              href: safe.href,
              kind: safe.kind,
              children: [{ type: "text", value: displayLabel }],
            });
            i += autoMatch[0].length;
            continue;
          }
        }

        const emailAutoMatch = /^<([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>/.exec(
          rest,
        );
        if (emailAutoMatch) {
          const email = emailAutoMatch[1];
          nodes.push({
            type: "link",
            href: `mailto:${email}`,
            kind: "mailto",
            children: [{ type: "text", value: email }],
          });
          i += emailAutoMatch[0].length;
          continue;
        }

        const anchorMatch = INLINE_HTML_ANCHOR_RE.exec(rest);
        if (anchorMatch) {
          const rawHref = anchorMatch[1] ?? anchorMatch[2] ?? anchorMatch[3] ?? "";
          const inner = anchorMatch[4];
          const linkNode = buildLinkNode(inner, rawHref, undefined, refs, true);
          if (linkNode) {
            nodes.push(linkNode);
          } else {
            nodes.push(...parseInlineTokens(inner, refs, false));
          }
          i += anchorMatch[0].length;
          continue;
        }
      }

      const htmlTagMatch = INLINE_HTML_TAG_RE.exec(rest);
      if (htmlTagMatch) {
        const tag = htmlTagMatch[1].toLowerCase();
        const inner = htmlTagMatch[2];
        if (tag === "code") {
          nodes.push({ type: "code", value: decodeHtmlEntities(inner) });
        } else if (tag === "strong" || tag === "b") {
          nodes.push({
            type: "bold",
            children: parseInlineTokens(inner, refs, allowLinks),
          });
        } else if (tag === "em" || tag === "i") {
          nodes.push({
            type: "italic",
            children: parseInlineTokens(inner, refs, allowLinks),
          });
        } else if (tag === "del" || tag === "s") {
          nodes.push({
            type: "strikethrough",
            children: parseInlineTokens(inner, refs, allowLinks),
          });
        }
        i += htmlTagMatch[0].length;
        continue;
      }
    }

    // 6. Bare URLs (`https://...`, `http://...`, `www....`)
    if (allowLinks && (ch === "h" || ch === "H" || ch === "w" || ch === "W")) {
      const prev = i > 0 ? text[i - 1] : undefined;
      if (!isWordChar(prev) && prev !== "/" && prev !== "@" && prev !== "=") {
        const urlMatch = BARE_URL_AT_POS_RE.exec(text.slice(i));
        if (urlMatch) {
          const cleanUrl = trimTrailingUrlPunctuation(urlMatch[0]);
          const safe = resolveSafeLink(cleanUrl);
          if (safe && cleanUrl.length >= 4) {
            nodes.push({
              type: "link",
              href: safe.href,
              kind: safe.kind,
              children: [{ type: "text", value: cleanUrl }],
            });
            i += cleanUrl.length;
            continue;
          }
        }
      }
    }

    // 7. Bare email addresses (`user@example.com`)
    if (allowLinks && /[a-zA-Z0-9]/.test(ch)) {
      const prev = i > 0 ? text[i - 1] : undefined;
      if (!isWordChar(prev) && prev !== "." && prev !== "_" && prev !== "%" && prev !== "+" && prev !== "-" && prev !== "@") {
        const emailMatch = EMAIL_AT_POS_RE.exec(text.slice(i));
        if (emailMatch) {
          const email = emailMatch[0];
          const after = text[i + email.length];
          if (!isWordChar(after)) {
            nodes.push({
              type: "link",
              href: `mailto:${email}`,
              kind: "mailto",
              children: [{ type: "text", value: email }],
            });
            i += email.length;
            continue;
          }
        }
      }
    }

    // 8. Strikethrough (`~~text~~`)
    if (ch === "~" && text[i + 1] === "~" && !/\s/.test(text[i + 2] ?? "")) {
      const close = findClosingDelimiter(text, i + 2, "~~", false);
      if (close !== -1) {
        nodes.push({
          type: "strikethrough",
          children: parseInlineTokens(text.slice(i + 2, close), refs, allowLinks),
        });
        i = close + 2;
        continue;
      }
    }

    // 9. Bold + Italic (`***text***`, `___text___`), Bold (`**text**`, `__text__`), Italic (`*text*`, `_text_`)
    if (ch === "*" || ch === "_") {
      const isUnderscore = ch === "_";
      const prev = i > 0 ? text[i - 1] : undefined;

      // For underscores, ignore mid-word underscores (preserves `snake_case_id`)
      const canOpen = !isUnderscore || !isWordChar(prev);

      if (canOpen) {
        // Bold-italic (`***` or `___`)
        if (
          text.startsWith(ch.repeat(3), i) &&
          !/\s/.test(text[i + 3] ?? "")
        ) {
          const close = findClosingDelimiter(
            text,
            i + 3,
            ch.repeat(3),
            isUnderscore,
          );
          if (close !== -1) {
            nodes.push({
              type: "bold",
              children: [
                {
                  type: "italic",
                  children: parseInlineTokens(
                    text.slice(i + 3, close),
                    refs,
                    allowLinks,
                  ),
                },
              ],
            });
            i = close + 3;
            continue;
          }
        }

        // Bold (`**` or `__`)
        if (
          text.startsWith(ch.repeat(2), i) &&
          !/\s/.test(text[i + 2] ?? "")
        ) {
          const close = findClosingDelimiter(
            text,
            i + 2,
            ch.repeat(2),
            isUnderscore,
          );
          if (close !== -1) {
            nodes.push({
              type: "bold",
              children: parseInlineTokens(
                text.slice(i + 2, close),
                refs,
                allowLinks,
              ),
            });
            i = close + 2;
            continue;
          }
        }

        // Italic (`*` or `_`)
        const next = text[i + 1];
        if (next && !/\s/.test(next) && next !== ch) {
          const close = findClosingDelimiter(text, i + 1, ch, isUnderscore);
          if (close !== -1) {
            nodes.push({
              type: "italic",
              children: parseInlineTokens(
                text.slice(i + 1, close),
                refs,
                allowLinks,
              ),
            });
            i = close + 1;
            continue;
          }
        }
      }
    }

    // 10. Plain text character
    appendTextNode(nodes, ch);
    i++;
  }

  // Decode safe HTML entities on prose text nodes only
  for (const node of nodes) {
    if (node.type === "text") {
      node.value = decodeHtmlEntities(node.value);
    }
  }

  return nodes;
}

function getIndentWidth(line: string): number {
  let width = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === " ") width += 1;
    else if (ch === "\t") width += 2;
    else break;
  }
  return width;
}

function stripIndent(line: string, target: number): string {
  let width = 0;
  let i = 0;
  while (i < line.length && width < target) {
    const ch = line[i];
    if (ch === " ") {
      width += 1;
      i += 1;
    } else if (ch === "\t") {
      width += 2;
      i += 1;
    } else {
      break;
    }
  }
  return line.slice(i);
}

function parseFenceOpen(line: string): { char: string; len: number; language: string } | null {
  const trimmed = line.trim();
  const match = /^(`{3,}|~{3,})(.*)$/.exec(trimmed);
  if (!match) return null;
  const char = match[1][0];
  const info = match[2].trim();
  if (char === "`" && info.includes("`")) return null;
  const language = info.split(/\s+/)[0] || "";
  return { char, len: match[1].length, language };
}

function isHorizontalRule(line: string): boolean {
  const trimmed = line.trim();
  return /^([-*_])(?:\s*\1){2,}\s*$/.test(trimmed);
}

/**
 * Splits a Markdown table row on unescaped `|` delimiters outside inline code spans.
 */
function parseTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|") && !trimmed.endsWith("\\|")) {
    trimmed = trimmed.slice(0, -1);
  }

  const cells: string[] = [];
  let current = "";
  let i = 0;

  while (i < trimmed.length) {
    const ch = trimmed[i];
    if (ch === "\\" && trimmed[i + 1] === "|") {
      current += "|";
      i += 2;
      continue;
    }
    if (ch === "`") {
      let tickLen = 0;
      while (i + tickLen < trimmed.length && trimmed[i + tickLen] === "`") {
        tickLen++;
      }
      const fence = "`".repeat(tickLen);
      const close = trimmed.indexOf(fence, i + tickLen);
      if (close !== -1) {
        current += trimmed.slice(i, close + tickLen);
        i = close + tickLen;
        continue;
      }
      current += fence;
      i += tickLen;
      continue;
    }
    if (ch === "|") {
      cells.push(current.trim());
      current = "";
      i++;
      continue;
    }
    current += ch;
    i++;
  }

  cells.push(current.trim());
  return cells;
}

function parseTableSeparator(line: string): TableAlignment[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) {
    return null;
  }
  const cells = parseTableRow(trimmed);
  if (cells.length === 0) return null;

  const alignments: TableAlignment[] = [];
  for (const cell of cells) {
    if (!/^:?-{1,}:?$/.test(cell)) return null;
    if (cell.startsWith(":") && cell.endsWith(":")) {
      alignments.push("center");
    } else if (cell.endsWith(":")) {
      alignments.push("right");
    } else {
      alignments.push("left");
    }
  }
  return alignments;
}

function matchListMarker(
  line: string,
): {
  kind: "ul" | "ol";
  indent: number;
  start: number;
  content: string;
  contentIndent: number;
  checked?: boolean;
} | null {
  const indent = getIndentWidth(line);
  const afterIndent = stripIndent(line, indent);

  const ulMatch = /^([-*•+])\s+(.*)$/.exec(afterIndent);
  if (ulMatch) {
    let content = ulMatch[2];
    let checked: boolean | undefined;
    const taskMatch = /^\[([ xX])\]\s+(.*)$/.exec(content);
    if (taskMatch) {
      checked = taskMatch[1].toLowerCase() === "x";
      content = taskMatch[2];
    }
    return {
      kind: "ul",
      indent,
      start: 1,
      content,
      contentIndent: indent + ulMatch[1].length + 1,
      checked,
    };
  }

  const olMatch = /^(\d+)[.)]\s+(.*)$/.exec(afterIndent);
  if (olMatch) {
    return {
      kind: "ol",
      indent,
      start: Math.max(1, Number.parseInt(olMatch[1], 10)),
      content: olMatch[2],
      contentIndent: indent + olMatch[1].length + 2,
    };
  }

  return null;
}

function isBlockStart(
  lines: string[],
  index: number,
  currTrimmed: string,
): boolean {
  return (
    !currTrimmed ||
    parseFenceOpen(lines[index]) !== null ||
    isHorizontalRule(currTrimmed) ||
    /^(#{1,6})\s+/.test(currTrimmed) ||
    /^>\s?/.test(currTrimmed) ||
    matchListMarker(lines[index]) !== null ||
    (currTrimmed.includes("|") &&
      index + 1 < lines.length &&
      parseTableSeparator(lines[index + 1]) !== null)
  );
}

/**
 * Extracts `[ref]: https://url "Optional title"` definitions outside fenced code blocks.
 */
function extractReferenceDefinitions(lines: string[]): {
  cleanedLines: string[];
  refs: ReferenceMap;
} {
  const refs: ReferenceMap = new Map();
  const cleanedLines: string[] = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!inFence) {
      const open = parseFenceOpen(line);
      if (open) {
        inFence = true;
        fenceChar = open.char;
        fenceLen = open.len;
        cleanedLines.push(line);
        continue;
      }

      const refMatch = /^\s{0,3}\[([^\]]+)\]:\s*(\S+)(?:\s+(?:"([^"]*)"|'([^']*)'))?\s*$/.exec(
        line,
      );
      if (refMatch) {
        const key = normalizeRefKey(refMatch[1]);
        const safe = resolveSafeLink(refMatch[2]);
        if (key && safe) {
          refs.set(key, {
            href: refMatch[2].trim(),
            title: refMatch[3] ?? refMatch[4],
          });
          continue;
        }
      }

      cleanedLines.push(line);
    } else {
      cleanedLines.push(line);
      const closeRe = new RegExp(`^\\${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
        fenceChar = "";
        fenceLen = 0;
      }
    }
  }

  return { cleanedLines, refs };
}

function parseMarkdownBlockLines(lines: string[], refs: ReferenceMap): BlockNode[] {
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Fenced code block (``` or ~~~, matching fence char and length)
    const fenceOpen = parseFenceOpen(line);
    if (fenceOpen) {
      const closeRe = new RegExp(`^\\${fenceOpen.char}{${fenceOpen.len},}\\s*$`);
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !closeRe.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({
        type: "code-block",
        language: fenceOpen.language,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // 2. Horizontal rule
    if (isHorizontalRule(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // 3. ATX Headings (# through ######)
    const headingMatch = /^(#{1,6})\s+(.+?)\s*$/.exec(trimmed);
    if (headingMatch) {
      const headingText = headingMatch[2].replace(/\s+#+\s*$/, "").trim();
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        children: parseInlineTokens(headingText, refs),
      });
      i++;
      continue;
    }

    // 4. Blockquote (supports nested headings, lists, code blocks, quotes)
    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length) {
        const qTrimmed = lines[i].trim();
        if (/^>\s?/.test(qTrimmed)) {
          quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
          continue;
        }
        break;
      }
      blocks.push({
        type: "blockquote",
        blocks: parseMarkdownBlockLines(quoteLines, refs),
      });
      continue;
    }

    // 5. Markdown table (escaped pipes, inline-code pipes, column alignments)
    if (trimmed.includes("|") && i + 1 < lines.length) {
      const alignments = parseTableSeparator(lines[i + 1]);
      if (alignments) {
        const headerRaw = parseTableRow(line);
        const colCount = Math.max(headerRaw.length, alignments.length);
        const normalizedAlignments: TableAlignment[] = Array.from(
          { length: colCount },
          (_, cIdx) => alignments[cIdx] ?? "left",
        );
        const headers = Array.from({ length: colCount }, (_, cIdx) =>
          parseInlineTokens(headerRaw[cIdx] ?? "", refs),
        );
        const headerHasOuterPipes =
          trimmed.startsWith("|") || trimmed.endsWith("|");

        i += 2;
        const rows: InlineNode[][][] = [];
        while (i < lines.length) {
          const rowTrimmed = lines[i].trim();
          if (!rowTrimmed || !rowTrimmed.includes("|")) break;
          if (
            headerHasOuterPipes &&
            !rowTrimmed.startsWith("|") &&
            !rowTrimmed.endsWith("|")
          ) {
            break;
          }
          if (
            parseFenceOpen(lines[i]) !== null ||
            /^(#{1,6})\s+/.test(rowTrimmed) ||
            /^>\s?/.test(rowTrimmed)
          ) {
            break;
          }
          const rawCells = parseTableRow(lines[i]);
          if (rawCells.length === 1 && colCount > 1) break;
          rows.push(
            Array.from({ length: colCount }, (_, cIdx) =>
              parseInlineTokens(rawCells[cIdx] ?? "", refs),
            ),
          );
          i++;
        }

        blocks.push({
          type: "table",
          alignments: normalizedAlignments,
          headers,
          rows,
        });
        continue;
      }
    }

    // 6. Unordered & Ordered lists (nested sub-lists, multi-line items, loose lists, start attr, tasks)
    const firstMarker = matchListMarker(line);
    if (firstMarker) {
      const listKind = firstMarker.kind;
      const baseIndent = firstMarker.indent;
      const listStart = firstMarker.start;
      const items: ListItemNode[] = [];

      while (i < lines.length) {
        const marker = matchListMarker(lines[i]);
        if (!marker || marker.kind !== listKind || marker.indent !== baseIndent) {
          break;
        }

        const itemLines: string[] = [marker.content];
        const nestedLines: string[] = [];
        const checked = marker.checked;
        i++;

        while (i < lines.length) {
          const nextLine = lines[i];
          const nextTrimmed = nextLine.trim();

          if (!nextTrimmed) {
            // Look ahead past blank lines to see if the list continues (loose list) or nested block continues
            let lookAhead = i + 1;
            while (lookAhead < lines.length && !lines[lookAhead].trim()) {
              lookAhead++;
            }
            if (lookAhead >= lines.length) {
              i = lookAhead;
              break;
            }
            const nextNonEmpty = lines[lookAhead];
            const aheadMarker = matchListMarker(nextNonEmpty);
            if (
              aheadMarker &&
              aheadMarker.kind === listKind &&
              aheadMarker.indent === baseIndent
            ) {
              // Loose list: move straight to the next sibling item without resetting <ol> numbering
              i = lookAhead;
              break;
            }
            if (getIndentWidth(nextNonEmpty) > baseIndent) {
              nestedLines.push("");
              i++;
              continue;
            }
            break;
          }

          const nextIndent = getIndentWidth(nextLine);
          const nextMarker = matchListMarker(nextLine);

          // Sibling item at same level -> end current item
          if (nextMarker && nextMarker.indent <= baseIndent) {
            break;
          }

          // Indented nested item / nested block (sub-list, code fence, paragraph)
          if (nextIndent > baseIndent) {
            nestedLines.push(stripIndent(nextLine, marker.contentIndent));
            i++;
            continue;
          }

          // Unindented non-list block starts -> end list
          if (isBlockStart(lines, i, nextTrimmed)) {
            break;
          }

          // Wrapped continuation line directly under list item
          if (nestedLines.length > 0) {
            nestedLines.push(nextTrimmed);
          } else {
            itemLines.push(nextTrimmed);
          }
          i++;
        }

        // Parse nested blocks if present (recursively handles sub-lists & fenced code in lists)
        const subBlocks =
          nestedLines.length > 0
            ? parseMarkdownBlockLines(nestedLines, refs)
            : [];

        items.push({
          lines: itemLines.map((l) => parseInlineTokens(l, refs)),
          checked,
          subBlocks,
        });
      }

      if (listKind === "ul") {
        blocks.push({ type: "unordered-list", items });
      } else {
        blocks.push({ type: "ordered-list", start: listStart, items });
      }
      continue;
    }

    // 7. Paragraph (also checks Setext heading underline `===` or `---`)
    const paraLines: string[] = [];
    let setextLevel: 1 | 2 | null = null;
    while (i < lines.length) {
      const curr = lines[i].trim();
      if (paraLines.length > 0 && /^={3,}\s*$/.test(curr)) {
        setextLevel = 1;
        i++;
        break;
      }
      if (paraLines.length > 0 && /^-{3,}\s*$/.test(curr)) {
        setextLevel = 2;
        i++;
        break;
      }
      if (isBlockStart(lines, i, curr)) {
        break;
      }
      paraLines.push(curr);
      i++;
    }
    if (setextLevel !== null && paraLines.length > 0) {
      blocks.push({
        type: "heading",
        level: setextLevel,
        children: parseInlineTokens(paraLines.join(" "), refs),
      });
    } else if (paraLines.length > 0) {
      blocks.push({
        type: "paragraph",
        lines: paraLines.map((l) => parseInlineTokens(l, refs)),
      });
    }
  }

  return blocks;
}

function parseMarkdownBlocks(content: string): BlockNode[] {
  const normalized = normalizeMarkdownResponse(content);
  if (!normalized) return [];
  const { cleanedLines, refs } = extractReferenceDefinitions(
    normalized.split("\n"),
  );
  return parseMarkdownBlockLines(cleanedLines, refs);
}

function countInlineChars(nodes: InlineNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === "text" || node.type === "code") {
      count += node.value.length;
    } else if (node.type === "break") {
      count += 1;
    } else {
      count += countInlineChars(node.children);
    }
  }
  return count;
}

function countListItemChars(item: ListItemNode): number {
  let count = item.checked !== undefined ? 2 : 0;
  for (const line of item.lines) {
    count += countInlineChars(line);
  }
  if (item.subBlocks.length > 0) {
    count += countBlockChars(item.subBlocks);
  }
  return count;
}

function countBlockChars(blocks: BlockNode[]): number {
  let count = 0;
  for (const block of blocks) {
    switch (block.type) {
      case "heading":
        count += countInlineChars(block.children);
        break;
      case "paragraph":
        for (const line of block.lines) {
          count += countInlineChars(line);
        }
        break;
      case "blockquote":
        count += countBlockChars(block.blocks);
        break;
      case "unordered-list":
      case "ordered-list":
        for (const item of block.items) {
          count += countListItemChars(item);
        }
        break;
      case "code-block":
        count += Math.max(1, block.code.length);
        break;
      case "table":
        for (const head of block.headers) {
          count += countInlineChars(head);
        }
        for (const row of block.rows) {
          for (const cell of row) {
            count += countInlineChars(cell);
          }
        }
        break;
      case "hr":
        count += 1;
        break;
    }
  }
  return count;
}

interface BudgetCursor {
  remaining: number;
}

function renderInlineNodes(
  nodes: InlineNode[],
  cursor: BudgetCursor,
  keyPrefix: string,
): React.ReactNode[] {
  const output: React.ReactNode[] = [];

  for (let idx = 0; idx < nodes.length; idx++) {
    if (cursor.remaining <= 0) break;

    const node = nodes[idx];
    const key = `${keyPrefix}-${idx}`;

    if (node.type === "break") {
      if (cursor.remaining !== Infinity) {
        cursor.remaining -= 1;
      }
      output.push(<br key={key} />);
      continue;
    }

    if (node.type === "text") {
      const slice =
        cursor.remaining === Infinity
          ? node.value
          : node.value.slice(0, cursor.remaining);
      if (slice.length > 0) {
        if (cursor.remaining !== Infinity) {
          cursor.remaining -= slice.length;
        }
        output.push(<React.Fragment key={key}>{slice}</React.Fragment>);
      }
      continue;
    }

    if (node.type === "code") {
      const slice =
        cursor.remaining === Infinity
          ? node.value
          : node.value.slice(0, cursor.remaining);
      if (slice.length > 0) {
        if (cursor.remaining !== Infinity) {
          cursor.remaining -= slice.length;
        }
        output.push(
          <code
            key={key}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-code)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--chat-accent)]"
          >
            {slice}
          </code>,
        );
      }
      continue;
    }

    const childNodes = renderInlineNodes(node.children, cursor, key);
    if (childNodes.length === 0) continue;

    if (node.type === "bold") {
      output.push(
        <strong key={key} className="font-semibold text-[var(--text-primary)]">
          {childNodes}
        </strong>,
      );
    } else if (node.type === "italic") {
      output.push(
        <em key={key} className="italic text-[var(--text-secondary)]">
          {childNodes}
        </em>,
      );
    } else if (node.type === "strikethrough") {
      output.push(
        <del key={key} className="text-[var(--text-muted)] line-through">
          {childNodes}
        </del>,
      );
    } else if (node.type === "link") {
      if (node.kind === "internal-route") {
        output.push(
          <Link
            key={key}
            href={node.href}
            title={node.title}
            className={LINK_CLASS}
          >
            {childNodes}
          </Link>,
        );
      } else if (node.kind === "mailto" || node.kind === "tel" || node.kind === "hash") {
        output.push(
          <a
            key={key}
            href={node.href}
            title={node.title}
            className={LINK_CLASS}
          >
            {childNodes}
          </a>,
        );
      } else {
        output.push(
          <a
            key={key}
            href={node.href}
            title={node.title}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            {childNodes}
          </a>,
        );
      }
    }
  }

  return output;
}

function getAlignmentClass(alignment: TableAlignment | undefined): string {
  if (alignment === "center") return " text-center";
  if (alignment === "right") return " text-right";
  return "";
}

function renderListItems(
  items: ListItemNode[],
  cursor: BudgetCursor,
  keyPrefix: string,
): React.ReactNode[] {
  const renderedItems: React.ReactNode[] = [];

  for (let iIdx = 0; iIdx < items.length; iIdx++) {
    if (cursor.remaining <= 0) break;
    const item = items[iIdx];
    const itemKey = `${keyPrefix}-${iIdx}`;
    const lineNodes: React.ReactNode[] = [];

    if (item.checked !== undefined && cursor.remaining > 0) {
      const marker = item.checked ? "☑ " : "☐ ";
      const slice =
        cursor.remaining === Infinity
          ? marker
          : marker.slice(0, cursor.remaining);
      if (slice.length > 0) {
        if (cursor.remaining !== Infinity) cursor.remaining -= slice.length;
        lineNodes.push(<React.Fragment key="task">{slice}</React.Fragment>);
      }
    }

    for (let lIdx = 0; lIdx < item.lines.length; lIdx++) {
      if (cursor.remaining <= 0) break;
      const nodes = renderInlineNodes(
        item.lines[lIdx],
        cursor,
        `${itemKey}-l-${lIdx}`,
      );
      if (nodes.length > 0) {
        lineNodes.push(
          <React.Fragment key={`ln-${lIdx}`}>
            {lIdx > 0 && <br />}
            {nodes}
          </React.Fragment>,
        );
      }
    }

    const nestedNodes =
      item.subBlocks.length > 0 && cursor.remaining > 0
        ? renderMarkdownBlocksWithCursor(item.subBlocks, cursor, `${itemKey}-sub`)
        : [];

    if (lineNodes.length > 0 || nestedNodes.length > 0) {
      renderedItems.push(
        <li key={iIdx} className="pl-1 leading-relaxed">
          {lineNodes}
          {nestedNodes}
        </li>,
      );
    }
  }

  return renderedItems;
}

function renderMarkdownBlocksWithCursor(
  blocks: BlockNode[],
  cursor: BudgetCursor,
  keyPrefix: string,
): React.ReactNode[] {
  const elements: React.ReactNode[] = [];

  for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
    if (cursor.remaining <= 0) break;

    const block = blocks[bIdx];
    const key = `${keyPrefix}-${bIdx}`;

    switch (block.type) {
      case "hr": {
        if (cursor.remaining !== Infinity) {
          cursor.remaining -= 1;
        }
        elements.push(
          <hr
            key={key}
            className="my-3 border-t border-[var(--border-subtle)]"
          />,
        );
        break;
      }

      case "heading": {
        const children = renderInlineNodes(block.children, cursor, key);
        if (children.length === 0) break;
        const levelClass =
          block.level === 1
            ? "mt-4 mb-2 text-base font-semibold tracking-tight text-[var(--text-primary)] first:mt-0"
            : block.level === 2
              ? "mt-3.5 mb-1.5 text-[15px] font-semibold text-[var(--text-primary)] first:mt-0"
              : "mt-3 mb-1 text-sm font-semibold text-[var(--text-primary)] first:mt-0";
        elements.push(
          <p key={key} className={levelClass}>
            {children}
          </p>,
        );
        break;
      }

      case "code-block": {
        const codeSlice =
          cursor.remaining === Infinity
            ? block.code
            : block.code.slice(0, cursor.remaining);
        if (block.code.length === 0 && cursor.remaining > 0) {
          if (cursor.remaining !== Infinity) cursor.remaining -= 1;
        } else if (codeSlice.length === 0) {
          break;
        } else if (cursor.remaining !== Infinity) {
          cursor.remaining -= codeSlice.length;
        }

        elements.push(
          <CodeBlockCard key={key} language={block.language} code={codeSlice} />,
        );
        break;
      }

      case "blockquote": {
        const nested = renderMarkdownBlocksWithCursor(
          block.blocks,
          cursor,
          `${key}-q`,
        );
        if (nested.length > 0) {
          elements.push(
            <blockquote
              key={key}
              className="my-2.5 border-l-2 border-[var(--chat-accent)]/50 pl-3.5 text-[var(--text-muted)]"
            >
              {nested}
            </blockquote>,
          );
        }
        break;
      }

      case "table": {
        const headerCells: React.ReactNode[] = [];
        for (let hIdx = 0; hIdx < block.headers.length; hIdx++) {
          const cellNodes =
            cursor.remaining > 0
              ? renderInlineNodes(
                  block.headers[hIdx],
                  cursor,
                  `${key}-th-${hIdx}`,
                )
              : [];
          headerCells.push(
            <th
              key={hIdx}
              className={`px-3 py-2 font-semibold text-[var(--text-primary)]${getAlignmentClass(block.alignments[hIdx])}`}
            >
              {cellNodes}
            </th>,
          );
        }

        const bodyRows: React.ReactNode[] = [];
        for (let rIdx = 0; rIdx < block.rows.length; rIdx++) {
          if (cursor.remaining <= 0) break;
          const row = block.rows[rIdx];
          const rowCells: React.ReactNode[] = [];
          let rowHasContent = false;

          for (let cIdx = 0; cIdx < block.headers.length; cIdx++) {
            const cellNodes =
              cursor.remaining > 0
                ? renderInlineNodes(
                    row[cIdx] ?? [],
                    cursor,
                    `${key}-td-${rIdx}-${cIdx}`,
                  )
                : [];
            if (cellNodes.length > 0) rowHasContent = true;
            rowCells.push(
              <td
                key={cIdx}
                className={`px-3 py-2 align-top text-[var(--text-secondary)]${getAlignmentClass(block.alignments[cIdx])}`}
              >
                {cellNodes}
              </td>,
            );
          }

          if (rowHasContent) {
            bodyRows.push(
              <tr
                key={rIdx}
                className="border-b border-[var(--border-subtle)] last:border-b-0"
              >
                {rowCells}
              </tr>,
            );
          }
        }

        elements.push(
          <div
            key={key}
            className="my-2.5 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]"
          >
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                  {headerCells}
                </tr>
              </thead>
              {bodyRows.length > 0 && <tbody>{bodyRows}</tbody>}
            </table>
          </div>,
        );
        break;
      }

      case "unordered-list": {
        const renderedItems = renderListItems(block.items, cursor, `${key}-ul`);
        if (renderedItems.length > 0) {
          elements.push(
            <ul
              key={key}
              className="my-2 list-disc space-y-1.5 pl-5 marker:text-[var(--chat-accent)]/75"
            >
              {renderedItems}
            </ul>,
          );
        }
        break;
      }

      case "ordered-list": {
        const renderedItems = renderListItems(block.items, cursor, `${key}-ol`);
        if (renderedItems.length > 0) {
          elements.push(
            <ol
              key={key}
              start={block.start !== 1 ? block.start : undefined}
              className="my-2 list-decimal space-y-1.5 pl-5 marker:font-medium marker:text-[var(--chat-accent)]/80"
            >
              {renderedItems}
            </ol>,
          );
        }
        break;
      }

      case "paragraph": {
        const renderedLines: React.ReactNode[] = [];
        for (let lIdx = 0; lIdx < block.lines.length; lIdx++) {
          if (cursor.remaining <= 0) break;
          const nodes = renderInlineNodes(
            block.lines[lIdx],
            cursor,
            `${key}-p-${lIdx}`,
          );
          if (nodes.length > 0) {
            renderedLines.push(
              <React.Fragment key={lIdx}>
                {lIdx > 0 && <br />}
                {nodes}
              </React.Fragment>,
            );
          }
        }
        if (renderedLines.length > 0) {
          elements.push(
            <p key={key} className="mb-2.5 leading-relaxed last:mb-0">
              {renderedLines}
            </p>,
          );
        }
        break;
      }
    }
  }

  return elements;
}

function renderMarkdownBlocks(
  blocks: BlockNode[],
  budget: number,
): React.ReactNode[] {
  const cursor: BudgetCursor = { remaining: budget };
  return renderMarkdownBlocksWithCursor(blocks, cursor, "blk");
}

export interface ChatMessageContentProps {
  content: string;
  animateTypewriter?: boolean;
  onTypewriterProgress?: () => void;
  onTypewriterComplete?: () => void;
}

/**
 * Progressive Markdown renderer that reveals blocks, formatting, and text
 * character-by-character without pre-allocating space for untyped content.
 */
export default function ChatMessageContent({
  content,
  animateTypewriter = false,
  onTypewriterProgress,
  onTypewriterComplete,
}: ChatMessageContentProps) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);
  const totalChars = useMemo(() => countBlockChars(blocks), [blocks]);

  const [revealedState, setRevealedState] = useState<{
    content: string;
    count: number;
  }>(() => ({
    content,
    count: animateTypewriter ? 0 : totalChars,
  }));

  const revealedChars =
    revealedState.content === content ? revealedState.count : 0;

  const completedCallbackRef = useRef(onTypewriterComplete);
  const progressCallbackRef = useRef(onTypewriterProgress);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    completedCallbackRef.current = onTypewriterComplete;
  }, [onTypewriterComplete]);

  useEffect(() => {
    progressCallbackRef.current = onTypewriterProgress;
  }, [onTypewriterProgress]);

  useEffect(() => {
    if (!animateTypewriter) {
      hasCompletedRef.current = false;
      return;
    }

    hasCompletedRef.current = false;

    let rafId = 0;
    let lastTime = performance.now();
    let currentFloat = 0;
    let lastCommitted = -1;

    // Adaptive typing speed: crisp & natural for short replies, smooth for long replies
    const charsPerSecond = Math.min(420, Math.max(120, totalChars / 3.2));

    const tick = (now: number) => {
      if (totalChars === 0) {
        setRevealedState({ content, count: 0 });
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          completedCallbackRef.current?.();
        }
        return;
      }

      const dt = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      currentFloat = Math.min(
        totalChars,
        currentFloat + (dt / 1000) * charsPerSecond,
      );
      const nextInt = Math.floor(currentFloat);

      if (nextInt > lastCommitted) {
        lastCommitted = nextInt;
        setRevealedState({ content, count: nextInt });
        progressCallbackRef.current?.();
      }

      if (nextInt >= totalChars) {
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          completedCallbackRef.current?.();
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [content, animateTypewriter, totalChars]);

  const effectiveBudget = animateTypewriter ? revealedChars : Infinity;
  const renderedElements = useMemo(
    () => renderMarkdownBlocks(blocks, effectiveBudget),
    [blocks, effectiveBudget],
  );

  return (
    <div className="break-words [overflow-wrap:anywhere] text-[14.5px] md:text-[15px] leading-[1.68] text-[var(--text-primary)]">
      {renderedElements}
    </div>
  );
}
