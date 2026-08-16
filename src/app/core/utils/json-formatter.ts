import type { ResponseType } from '../models/public-api';

/** Pretty-print an unknown value as JSON with 2-space indentation. */
export function formatJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/** Escape a string for safe insertion into HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escape a string for safe insertion into a single-quoted JS context. */
export function escapeJsString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

/**
 * Produce syntax-highlighted HTML for a JSON string.
 * The input is escaped first, so the output is safe to bind with [innerHTML].
 */
export function highlightJson(json: string): string {
  const escaped = escapeHtml(json);

  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      let cls = 'json-number';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'json-key' : 'json-string';
      } else if (/true|false/.test(match)) {
        cls = 'json-boolean';
      } else if (/null/.test(match)) {
        cls = 'json-null';
      }
      return `<span class="${cls}">${match}</span>`;
    },
  );
}

const XML_INDENT_RE = /(>)(<)(\/*)/g;
const XML_STRIP_RE = />\s*</g;

/** Lightweight XML pretty printer that preserves element structure. */
export function formatXml(xml: string): string {
  if (!xml.trim()) {
    return '';
  }

  const pretty = xml.replace(XML_STRIP_RE, '><').replace(XML_INDENT_RE, '$1\n$2$3');

  const lines: string[] = [];
  const stack: number[] = [];
  let currentIndent = 0;

  for (const rawLine of pretty.split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const closing = /^<\//.test(line);
    const selfClosing = /\/>$/.test(line);

    if (closing) {
      currentIndent = Math.max(0, (stack.pop() ?? 1) - 1);
    }

    lines.push(`${'  '.repeat(currentIndent)}${line}`);

    if (!closing && !selfClosing && /^<[^!/?]/.test(line)) {
      stack.push(currentIndent + 1);
      currentIndent += 1;
    }
  }

  return lines.join('\n');
}

/** Determine the practical response type from headers + body sniffing. */
export function detectResponseType(
  rawBody: string,
  contentType?: string,
): ResponseType {
  const ct = (contentType ?? '').toLowerCase();

  if (ct.includes('image/')) {
    return 'image';
  }
  if (ct.includes('xml') || ct.includes('rss') || ct.includes('atom')) {
    return 'xml';
  }
  if (ct.includes('json')) {
    return 'json';
  }
  if (ct.includes('text/html')) {
    return 'text';
  }
  if (ct.includes('text/')) {
    return 'text';
  }

  const trimmed = rawBody.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      /* fall through */
    }
  }
  if (/^<\?xml/.test(trimmed) || /^<[a-zA-Z][^>]*>/.test(trimmed)) {
    return 'xml';
  }

  return 'text';
}

/** Compute byte size of a string without allocating an extra buffer. */
export function byteSize(text: string): number {
  return new Blob([text]).size;
}

/** Human readable byte size. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Parse a body into structured JSON, returning null on failure. */
export function tryParseJson(raw: string): unknown | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}
