"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";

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

function splitForTypewriter(text: string, keyPrefix: string): React.ReactNode {
  return text.split("").map((char, idx) => (
    <span key={`${keyPrefix}-${idx}`} className="type-char inline whitespace-pre-wrap">
      {char}
    </span>
  ));
}

/**
 * Renders inline markdown tokens: links, bold, italic, and inline code.
 */
function renderInline(
  text: string,
  animateTypewriter: boolean,
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index);
      nodes.push(
        animateTypewriter
          ? splitForTypewriter(plain, `txt-${keyIdx++}`)
          : plain,
      );
    }

    const token = match[0];

    if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (isSafeHref(href)) {
          const isInternal = href.startsWith("/");
          const content = animateTypewriter
            ? splitForTypewriter(label, `lnk-${keyIdx}`)
            : label;
          nodes.push(
            isInternal ? (
              <Link
                key={`link-${keyIdx++}`}
                href={href}
                className="text-[var(--accent-primary)] underline underline-offset-2 hover:opacity-80"
              >
                {content}
              </Link>
            ) : (
              <a
                key={`link-${keyIdx++}`}
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel={
                  href.startsWith("mailto:") ? undefined : "noopener noreferrer"
                }
                className="text-[var(--accent-primary)] underline underline-offset-2 hover:opacity-80"
              >
                {content}
              </a>
            ),
          );
        } else {
          nodes.push(label);
        }
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith("`")) {
      const codeText = token.slice(1, -1);
      nodes.push(
        <code
          key={`code-${keyIdx++}`}
          className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-xs dark:bg-white/10"
        >
          {animateTypewriter
            ? splitForTypewriter(codeText, `cd-${keyIdx}`)
            : codeText}
        </code>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong
          key={`bold-${keyIdx++}`}
          className="font-semibold text-[var(--text-main)]"
        >
          {renderInline(token.slice(2, -2), animateTypewriter)}
        </strong>,
      );
    } else if (token.startsWith("*")) {
      nodes.push(
        <em key={`em-${keyIdx++}`} className="italic">
          {renderInline(token.slice(1, -1), animateTypewriter)}
        </em>,
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex);
    nodes.push(
      animateTypewriter ? splitForTypewriter(tail, `tail-${keyIdx++}`) : tail,
    );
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

export interface ChatMessageContentProps {
  content: string;
  animateTypewriter?: boolean;
  onTypewriterComplete?: () => void;
}

/**
 * Lightweight, dependency-free markdown renderer matching the reference
 * `ChatAssistant` formatting and GSAP character typewriter effect.
 */
export default function ChatMessageContent({
  content,
  animateTypewriter = false,
  onTypewriterComplete,
}: ChatMessageContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const completedCallbackRef = useRef(onTypewriterComplete);

  useEffect(() => {
    completedCallbackRef.current = onTypewriterComplete;
  }, [onTypewriterComplete]);

  useEffect(() => {
    if (!animateTypewriter || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const elements = containerRef.current?.querySelectorAll(".type-char");
      if (!elements || elements.length === 0) {
        completedCallbackRef.current?.();
        return;
      }

      gsap.set(elements, {
        opacity: 0,
      });

      gsap.to(elements, {
        opacity: 1,
        duration: 0.01,
        stagger: 0.012,
        ease: "none",
        onComplete: () => {
          completedCallbackRef.current?.();
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [content, animateTypewriter]);

  const normalized = content.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      elements.push(
        <code
          key={`pre-${blockKey++}`}
          className="my-2 block overflow-x-auto whitespace-pre rounded-lg border border-[var(--border-light)] bg-black/5 p-3 font-mono text-xs dark:bg-white/5"
        >
          {codeLines.join("\n")}
        </code>,
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      elements.push(
        <hr
          key={`hr-${blockKey++}`}
          className="my-3 border-t border-[var(--border-light)]"
        />,
      );
      i++;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      elements.push(
        <p
          key={`h-${blockKey++}`}
          className="mb-2 mt-3 font-semibold text-[var(--text-main)] first:mt-0"
        >
          {renderInline(headingMatch[2], animateTypewriter)}
        </p>,
      );
      i++;
      continue;
    }

    // Markdown table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }

      elements.push(
        <div
          key={`tbl-${blockKey++}`}
          className="my-2 overflow-x-auto rounded-lg border border-[var(--border-light)] bg-[var(--bg-secondary)]/60"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-light)] bg-[var(--bg-secondary)]">
                {headers.map((head, idx) => (
                  <th
                    key={idx}
                    className="px-3 py-2 font-semibold text-[var(--text-main)]"
                  >
                    {renderInline(head, animateTypewriter)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="border-b border-[var(--border-light)]/60 last:border-b-0"
                >
                  {headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2 align-top text-[var(--text-secondary)]"
                    >
                      {renderInline(row[cIdx] ?? "", animateTypewriter)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      elements.push(
        <ul
          key={`ul-${blockKey++}`}
          className="my-2 list-disc space-y-1 pl-5"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item, animateTypewriter)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol
          key={`ol-${blockKey++}`}
          className="my-2 list-decimal space-y-1 pl-5"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInline(item, animateTypewriter)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (i < lines.length) {
      const curr = lines[i].trim();
      if (
        !curr ||
        curr.startsWith("```") ||
        /^(-{3,}|\*{3,})$/.test(curr) ||
        /^(#{1,3})\s+/.test(curr) ||
        /^[-*•]\s+/.test(curr) ||
        /^\d+\.\s+/.test(curr) ||
        (curr.includes("|") &&
          i + 1 < lines.length &&
          isTableSeparator(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curr);
      i++;
    }

    elements.push(
      <p key={`p-${blockKey++}`} className="mb-2 leading-relaxed last:mb-0">
        {paraLines.map((pLine, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <br />}
            {renderInline(pLine, animateTypewriter)}
          </React.Fragment>
        ))}
      </p>,
    );
  }

  return (
    <div
      ref={containerRef}
      className="break-words [overflow-wrap:anywhere]"
    >
      {elements}
    </div>
  );
}
