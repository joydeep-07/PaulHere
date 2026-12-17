"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";

function CodeBlockCard({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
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

function isSafeHref(rawHref: string): boolean {
  const href = rawHref.trim();
  if (href.startsWith("/")) return true;
  try {
    const parsed = new URL(href);
    return (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

type InlineNode =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "bold"; children: InlineNode[] }
  | { type: "italic"; children: InlineNode[] }
  | { type: "link"; href: string; children: InlineNode[] };

type BlockNode =
  | { type: "heading"; level: 1 | 2 | 3; children: InlineNode[] }
  | { type: "paragraph"; lines: InlineNode[][] }
  | { type: "unordered-list"; items: InlineNode[][] }
  | { type: "ordered-list"; items: InlineNode[][] }
  | { type: "code-block"; language: string; code: string }
  | { type: "blockquote"; lines: InlineNode[][] }
  | { type: "table"; headers: InlineNode[][]; rows: InlineNode[][][] }
  | { type: "hr" };

function parseInlineTokens(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }

    const token = match[0];

    if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (isSafeHref(href)) {
          nodes.push({
            type: "link",
            href: href.trim(),
            children: [{ type: "text", value: label }],
          });
        } else {
          nodes.push({ type: "text", value: label });
        }
      } else {
        nodes.push({ type: "text", value: token });
      }
    } else if (token.startsWith("`")) {
      nodes.push({ type: "code", value: token.slice(1, -1) });
    } else if (token.startsWith("**")) {
      nodes.push({
        type: "bold",
        children: parseInlineTokens(token.slice(2, -2)),
      });
    } else if (token.startsWith("*")) {
      nodes.push({
        type: "italic",
        children: parseInlineTokens(token.slice(1, -1)),
      });
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: "text", value: text.slice(lastIndex) });
  }

  return nodes;
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(trimmed);
}

function isBlockStart(
  lines: string[],
  index: number,
  currTrimmed: string,
): boolean {
  return (
    !currTrimmed ||
    currTrimmed.startsWith("```") ||
    /^(-{3,}|\*{3,})$/.test(currTrimmed) ||
    /^(#{1,3})\s+/.test(currTrimmed) ||
    /^>\s?/.test(currTrimmed) ||
    /^[-*•]\s+/.test(currTrimmed) ||
    /^\d+\.\s+/.test(currTrimmed) ||
    (currTrimmed.includes("|") &&
      index + 1 < lines.length &&
      isTableSeparator(lines[index + 1]))
  );
}

function parseMarkdownBlocks(content: string): BlockNode[] {
  const normalized = content.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({
        type: "code-block",
        language,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3,
        children: parseInlineTokens(headingMatch[2]),
      });
      i++;
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const quoteLines: InlineNode[][] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(
          parseInlineTokens(lines[i].trim().replace(/^>\s?/, "")),
        );
        i++;
      }
      blocks.push({ type: "blockquote", lines: quoteLines });
      continue;
    }

    // Markdown table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(line).map((cell) =>
        parseInlineTokens(cell),
      );
      i += 2;
      const rows: InlineNode[][][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        const rawCells = parseTableRow(lines[i]);
        rows.push(
          headers.map((_, cIdx) => parseInlineTokens(rawCells[cIdx] ?? "")),
        );
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(
          parseInlineTokens(lines[i].trim().replace(/^[-*•]\s+/, "")),
        );
        i++;
      }
      blocks.push({ type: "unordered-list", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          parseInlineTokens(lines[i].trim().replace(/^\d+\.\s+/, "")),
        );
        i++;
      }
      blocks.push({ type: "ordered-list", items });
      continue;
    }

    // Paragraph
    const paraLines: InlineNode[][] = [];
    while (i < lines.length) {
      const curr = lines[i].trim();
      if (isBlockStart(lines, i, curr)) {
        break;
      }
      paraLines.push(parseInlineTokens(curr));
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", lines: paraLines });
    }
  }

  return blocks;
}

function countInlineChars(nodes: InlineNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === "text" || node.type === "code") {
      count += node.value.length;
    } else {
      count += countInlineChars(node.children);
    }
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
      case "blockquote":
        for (const line of block.lines) {
          count += countInlineChars(line);
        }
        break;
      case "unordered-list":
      case "ordered-list":
        for (const item of block.items) {
          count += countInlineChars(item);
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
    } else if (node.type === "link") {
      const isInternal = node.href.startsWith("/");
      const linkClass =
        "font-medium text-[var(--chat-accent)] underline decoration-[var(--chat-accent)]/40 underline-offset-2 transition-opacity hover:opacity-80";
      output.push(
        isInternal ? (
          <Link key={key} href={node.href} className={linkClass}>
            {childNodes}
          </Link>
        ) : (
          <a
            key={key}
            href={node.href}
            target={node.href.startsWith("mailto:") ? undefined : "_blank"}
            rel={
              node.href.startsWith("mailto:")
                ? undefined
                : "noopener noreferrer"
            }
            className={linkClass}
          >
            {childNodes}
          </a>
        ),
      );
    }
  }

  return output;
}

function renderMarkdownBlocks(
  blocks: BlockNode[],
  budget: number,
): React.ReactNode[] {
  const cursor: BudgetCursor = { remaining: budget };
  const elements: React.ReactNode[] = [];

  for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
    if (cursor.remaining <= 0) break;

    const block = blocks[bIdx];
    const key = `blk-${bIdx}`;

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
        const renderedLines: React.ReactNode[] = [];
        for (let lIdx = 0; lIdx < block.lines.length; lIdx++) {
          if (cursor.remaining <= 0) break;
          const nodes = renderInlineNodes(
            block.lines[lIdx],
            cursor,
            `${key}-q-${lIdx}`,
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
            <blockquote
              key={key}
              className="my-2.5 border-l-2 border-[var(--chat-accent)]/50 pl-3.5 text-[var(--text-muted)]"
            >
              {renderedLines}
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
              className="px-3 py-2 font-semibold text-[var(--text-primary)]"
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
                className="px-3 py-2 align-top text-[var(--text-secondary)]"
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
        const renderedItems: React.ReactNode[] = [];
        for (let iIdx = 0; iIdx < block.items.length; iIdx++) {
          if (cursor.remaining <= 0) break;
          const nodes = renderInlineNodes(
            block.items[iIdx],
            cursor,
            `${key}-ul-${iIdx}`,
          );
          if (nodes.length > 0) {
            renderedItems.push(
              <li key={iIdx} className="pl-1 leading-relaxed">
                {nodes}
              </li>,
            );
          }
        }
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
        const renderedItems: React.ReactNode[] = [];
        for (let iIdx = 0; iIdx < block.items.length; iIdx++) {
          if (cursor.remaining <= 0) break;
          const nodes = renderInlineNodes(
            block.items[iIdx],
            cursor,
            `${key}-ol-${iIdx}`,
          );
          if (nodes.length > 0) {
            renderedItems.push(
              <li key={iIdx} className="pl-1 leading-relaxed">
                {nodes}
              </li>,
            );
          }
        }
        if (renderedItems.length > 0) {
          elements.push(
            <ol
              key={key}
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
