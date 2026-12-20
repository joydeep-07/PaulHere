const OFFICIAL_SITE_ORIGIN = "https://paul-here.vercel.app";
const OFFICIAL_SITE_URL = `${OFFICIAL_SITE_ORIGIN}/`;

const LEGACY_PORTFOLIO_NETLIFY_RE =
  /(?:https?:\/\/)?(?:www\.)?(?:paulhere|paul-here|joydeep-?paul)\.netlify\.app(\/(?:[^\s)\]>]*[^\s)\]>.,;!?])?)?/gi;

const STATIC_ASSET_EXT_RE =
  /\.(?:pdf|png|jpe?g|webp|gif|svg|ico|mp4|webm|mp3|wav|zip|tar|gz|csv|json|txt|docx?|xlsx?|pptx?)(?:[?#].*)?$/i;

const BARE_DOMAIN_RE =
  /^(?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+(?:[/:?#][^\s]*)?$/i;

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  ndash: "\u2013",
  mdash: "\u2014",
  hellip: "\u2026",
  rarr: "\u2192",
  larr: "\u2190",
  uarr: "\u2191",
  darr: "\u2193",
  bull: "\u2022",
  middot: "\u00B7",
  copy: "\u00A9",
  reg: "\u00AE",
  trade: "\u2122",
  times: "\u00D7",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
};

/**
 * Rewrites legacy portfolio Netlify URLs returned by the external RAG knowledge base
 * or stored conversations to the official Vercel deployment URL.
 */
export function replaceLegacyPortfolioUrls(value: string): string {
  return value.replace(LEGACY_PORTFOLIO_NETLIFY_RE, (_match, suffix?: string) =>
    suffix ? `${OFFICIAL_SITE_ORIGIN}${suffix}` : OFFICIAL_SITE_URL,
  );
}

/**
 * Decodes common HTML entities in prose text nodes only (never call on code blocks).
 */
export function decodeHtmlEntities(text: string): string {
  if (!text.includes("&")) return text;
  return text.replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z]+);/g,
    (full, entity: string) => {
      if (entity.startsWith("#x") || entity.startsWith("#X")) {
        const codePoint = Number.parseInt(entity.slice(2), 16);
        if (
          Number.isFinite(codePoint) &&
          codePoint > 0 &&
          codePoint <= 0x10ffff
        ) {
          try {
            return String.fromCodePoint(codePoint);
          } catch {
            return full;
          }
        }
        return full;
      }
      if (entity.startsWith("#")) {
        const codePoint = Number.parseInt(entity.slice(1), 10);
        if (
          Number.isFinite(codePoint) &&
          codePoint > 0 &&
          codePoint <= 0x10ffff
        ) {
          try {
            return String.fromCodePoint(codePoint);
          } catch {
            return full;
          }
        }
        return full;
      }
      const mapped = NAMED_HTML_ENTITIES[entity.toLowerCase()];
      return mapped !== undefined ? mapped : full;
    },
  );
}

export type TableAlignment = "left" | "center" | "right";

/**
 * Splits a Markdown table row on unescaped `|` delimiters outside inline code spans.
 */
export function splitTableCells(line: string): string[] {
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

/**
 * Parses a Markdown table separator line into column alignments, or null if not a separator.
 */
export function parseTableSeparatorCells(line: string): TableAlignment[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) {
    return null;
  }
  const cells = splitTableCells(trimmed);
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

function formatBoldLabel(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (
    (trimmed.startsWith("**") && trimmed.endsWith("**")) ||
    (trimmed.startsWith("__") && trimmed.endsWith("__"))
  ) {
    return trimmed;
  }
  return `**${trimmed}**`;
}

function ensureSentencePunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/**
 * Enforces the maximum 2-column table rule on prose Markdown chunks.
 * Any table with 3+ columns is converted into clean, readable paragraph format
 * without losing any cell data, links, or inline formatting.
 */
function convertWideTablesToParagraphs(chunk: string): string {
  const lines = chunk.split("\n");
  const output: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.includes("|") && i + 1 < lines.length) {
      const alignments = parseTableSeparatorCells(lines[i + 1]);
      if (alignments) {
        const headers = splitTableCells(line);
        const colCount = Math.max(headers.length, alignments.length);
        const headerHasOuterPipes =
          trimmed.startsWith("|") || trimmed.endsWith("|");

        let end = i + 2;
        const rows: string[][] = [];
        while (end < lines.length) {
          const rowTrimmed = lines[end].trim();
          if (!rowTrimmed || !rowTrimmed.includes("|")) break;
          if (
            headerHasOuterPipes &&
            !rowTrimmed.startsWith("|") &&
            !rowTrimmed.endsWith("|")
          ) {
            break;
          }
          if (/^(#{1,6})\s+/.test(rowTrimmed) || /^>\s?/.test(rowTrimmed)) {
            break;
          }
          const rawCells = splitTableCells(lines[end]);
          if (rawCells.length === 1 && colCount > 1) break;
          rows.push(rawCells);
          end++;
        }

        // Preserve 1- or 2-column tables as-is; convert 3+ column tables to paragraphs
        if (colCount > 2) {
          const paragraphs: string[] = [];
          for (const row of rows) {
            const first = (row[0] ?? "").trim();
            const details: string[] = [];

            for (let cIdx = 1; cIdx < colCount; cIdx++) {
              const value = (row[cIdx] ?? "").trim();
              if (!value) continue;
              const header = (headers[cIdx] ?? "").trim();
              const cleanHeader = header.replace(/^\*\*|\*\*$/g, "").trim();
              details.push(
                cleanHeader
                  ? `${formatBoldLabel(`${cleanHeader}:`)} ${value}`
                  : value,
              );
            }

            if (first && details.length > 0) {
              paragraphs.push(
                ensureSentencePunctuation(
                  `${formatBoldLabel(first)} — ${details.join(". ")}`,
                ),
              );
            } else if (first) {
              paragraphs.push(ensureSentencePunctuation(formatBoldLabel(first)));
            } else if (details.length > 0) {
              paragraphs.push(ensureSentencePunctuation(details.join(". ")));
            }
          }

          if (paragraphs.length > 0) {
            if (output.length > 0 && output[output.length - 1].trim() !== "") {
              output.push("");
            }
            output.push(paragraphs.join("\n\n"));
            if (end < lines.length && lines[end].trim() !== "") {
              output.push("");
            }
          }

          i = end;
          continue;
        }

        // Keep 1-2 column table intact
        for (let k = i; k < end; k++) {
          output.push(lines[k]);
        }
        i = end;
        continue;
      }
    }

    output.push(line);
    i++;
  }

  return output.join("\n");
}

/**
 * Normalizes LLM-generated Markdown without altering code blocks or intent:
 * - normalizes CRLF/CR line endings
 * - decodes double-escaped literal "\n" sequences only when response has no real newlines
 * - rewrites legacy Netlify portfolio URLs
 * - fixes accidental spaces between link brackets and parentheses: `[label] (url)`
 * - converts any 3+ column table into paragraph format (enforcing max 2 columns)
 * - collapses excessive consecutive blank lines
 * - ensures fenced code blocks start on their own line when glued to trailing punctuation
 */
export function normalizeMarkdownResponse(raw: string): string {
  if (!raw) return "";

  let text = raw.replace(/\r\n?/g, "\n");

  // Some JSON proxies double-escape newlines, returning a single line with literal "\n"
  if (!text.includes("\n") && /\\n/.test(text)) {
    text = text.replace(/\\r\\n|\\n/g, "\n").replace(/\\t/g, "\t");
  }

  // Pre-split inline-glued code fences like "Example:```ts" onto their own line
  // only when the fence opener sits at the end of a line and isn't already inside a fence.
  const preLines = text.split("\n");
  const splitLines: string[] = [];
  let preInFence = false;
  let preFenceChar = "";
  let preFenceLen = 0;

  for (const line of preLines) {
    const trimmed = line.trim();
    if (!preInFence) {
      const normalOpen = /^(`{3,}|~{3,})(.*)$/.exec(trimmed);
      if (
        normalOpen &&
        !(normalOpen[1][0] === "`" && normalOpen[2].includes("`"))
      ) {
        preInFence = true;
        preFenceChar = normalOpen[1][0];
        preFenceLen = normalOpen[1].length;
        splitLines.push(line);
        continue;
      }

      const gluedOpen = /^(.+?[:.!?])[ \t]*(`{3,}[a-zA-Z0-9_+-]*)$/.exec(line);
      if (gluedOpen) {
        splitLines.push(gluedOpen[1], "", gluedOpen[2]);
        preInFence = true;
        preFenceChar = "`";
        const ticks = /^(`+)/.exec(gluedOpen[2]);
        preFenceLen = ticks ? ticks[1].length : 3;
        continue;
      }

      splitLines.push(line);
    } else {
      splitLines.push(line);
      const closeRe = new RegExp(`^\\${preFenceChar}{${preFenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        preInFence = false;
        preFenceChar = "";
        preFenceLen = 0;
      }
    }
  }

  // Split by fenced code blocks so code contents are never altered
  const segments: string[] = [];
  const lines = splitLines;
  let buffer: string[] = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  const flushProse = () => {
    if (buffer.length === 0) return;
    let chunk = buffer.join("\n");
    chunk = replaceLegacyPortfolioUrls(chunk);
    // Remove accidental whitespace between `]` and `(` in explicit Markdown links
    chunk = chunk.replace(
      /(\[[^\]\n]+\])[ \t]+(\((?:https?:\/\/|mailto:|tel:|\/|#|www\.))/gi,
      "$1$2",
    );
    // Enforce max 2-column table rule by reshaping 3+ column tables into paragraphs
    chunk = convertWideTablesToParagraphs(chunk);
    // Collapse 3+ consecutive blank lines down to a single blank line
    chunk = chunk.replace(/\n{3,}/g, "\n\n");
    segments.push(chunk);
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!inFence) {
      const openMatch = /^(`{3,}|~{3,})(.*)$/.exec(trimmed);
      if (
        openMatch &&
        !(openMatch[1][0] === "`" && openMatch[2].includes("`"))
      ) {
        flushProse();
        inFence = true;
        fenceChar = openMatch[1][0];
        fenceLen = openMatch[1].length;
        buffer.push(line);
        continue;
      }
      buffer.push(line);
    } else {
      buffer.push(line);
      const closeRe = new RegExp(`^\\${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        segments.push(buffer.join("\n"));
        buffer = [];
        inFence = false;
        fenceChar = "";
        fenceLen = 0;
      }
    }
  }

  if (inFence) {
    segments.push(buffer.join("\n"));
  } else {
    flushProse();
  }

  return segments.join("\n").trim();
}

export interface NormalizedLink {
  href: string;
  kind: "internal-route" | "hash" | "mailto" | "tel" | "external";
}

/**
 * Validates, unescapes, and classifies a raw Markdown link destination.
 * Strictly blocks dangerous protocols (`javascript:`, `data:`, `vbscript:`, etc.)
 * and protocol-relative URLs (`//evil.com`).
 */
export function resolveSafeLink(rawHref: string): NormalizedLink | null {
  if (!rawHref) return null;

  // Strip surrounding angle brackets and unescape common Markdown escapes inside URLs
  let href = rawHref.trim();
  if (href.startsWith("<") && href.endsWith(">")) {
    href = href.slice(1, -1).trim();
  }
  href = href.replace(/\\([\\`*_{}[\]()#+\-.!~|])/g, "$1");
  href = decodeHtmlEntities(href).trim();
  if (!href) return null;

  // Rewrite legacy portfolio Netlify URLs even inside saved chat history
  href = replaceLegacyPortfolioUrls(href);

  // Reject control characters or whitespace-only obfuscation inside scheme
  if (/[\u0000-\u001F\u007F]/.test(href)) return null;

  // Same-page hash anchors
  if (href.startsWith("#")) {
    return href.length > 1 ? { href, kind: "hash" } : null;
  }

  // Block protocol-relative URLs (`//example.com`)
  if (href.startsWith("//")) {
    return null;
  }

  // Single-slash root-relative internal links
  if (href.startsWith("/")) {
    // Static files (e.g. /Resume.pdf) must open via native <a>, not Next.js <Link>
    if (STATIC_ASSET_EXT_RE.test(href)) {
      return { href, kind: "external" };
    }
    return { href, kind: "internal-route" };
  }

  // Bare email addresses inside explicit links like `[Email](joydeeprnp8821@gmail.com)`
  if (EMAIL_RE.test(href)) {
    return { href: `mailto:${href}`, kind: "mailto" };
  }

  // Bare domain links without scheme like `[GitHub](github.com/joydeep-07)` or `www.example.com`
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(href)) {
    if (BARE_DOMAIN_RE.test(href)) {
      href = `https://${href}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(href);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { href: parsed.toString(), kind: "external" };
    }
    if (parsed.protocol === "mailto:") {
      return { href, kind: "mailto" };
    }
    if (parsed.protocol === "tel:") {
      return { href, kind: "tel" };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Cleans Markdown syntax into natural, readable plain text for speech synthesis.
 * Preserves hyphenated words (e.g. "full-stack", "real-time") and skips raw URLs/code blocks.
 */
export function cleanMarkdownForSpeech(text: string): string {
  if (!text) return "";

  return normalizeMarkdownResponse(text)
    // Remove fenced code blocks completely
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    // Unwrap inline code
    .replace(/`([^`]+)`/g, "$1")
    // Images -> alt text only
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    // Links -> readable label only
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove reference link definitions
    .replace(/^\s*\[[^\]]+\]:\s+\S+.*$/gm, "")
    // Remove bare URLs so TTS doesn't spell them out
    .replace(/https?:\/\/\S+/gi, "")
    // Remove heading / quote / horizontal rule markers at line starts
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}(?:>\s?)+/gm, "")
    .replace(/^\s*([-*_])(?:\s*\1){2,}\s*$/gm, " ")
    // Remove list bullets and task markers
    .replace(/^\s*[-*•+]\s+(?:\[[xX ]\]\s+)?/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    // Remove table separator rows and replace pipes with brief pauses
    .replace(/^\s*\|?(?:\s*:?-{1,}:?\s*\|)+\s*:?-{1,}:?\s*\|?\s*$/gm, "")
    .replace(/\|/g, ", ")
    // Strip markdown emphasis/strikethrough markers without breaking hyphenated words or snake_case
    .replace(/(\*\*\*|\*\*|\*|~~|___)/g, "")
    .replace(/(^|\s)_+|_+(\s|$)/g, "$1$2")
    // Strip simple inline HTML tags
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?(?:strong|b|em|i|code|del|s|a|p|div|span)\b[^>]*>/gi, "")
    .replace(/\\([\\`*_{}[\]()#+\-.!~|])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
