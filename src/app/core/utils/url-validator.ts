/** Validation result for a request URL. */
export interface UrlValidationResult {
  valid: boolean;
  reason?: string;
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

/**
 * Validate a URL before it is used for an outgoing request.
 *
 * Security posture:
 *  - Only `https:` is allowed for remote hosts.
 *  - `http:` is only tolerated for loopback development hosts.
 *  - Credentials embedded in the URL (user:pass@host) are rejected.
 *  - Non-http(s) schemes are rejected.
 */
export function validateApiUrl(url: string): UrlValidationResult {
  const trimmed = url.trim();

  if (!trimmed) {
    return { valid: false, reason: 'URL is empty.' };
  }

  if (trimmed.length > 2048) {
    return { valid: false, reason: 'URL is too long.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'URL is malformed and cannot be parsed.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'URLs containing embedded credentials are not allowed.' };
  }

  if (!parsed.hostname) {
    return { valid: false, reason: 'URL is missing a host.' };
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();

  if (parsed.protocol === 'https:') {
    return { valid: true };
  }

  if (parsed.protocol === 'http:' && LOCAL_HOSTS.has(host)) {
    return { valid: true, reason: 'Loopback HTTP is allowed for local development.' };
  }

  if (parsed.protocol === 'http:') {
    return { valid: false, reason: 'Only HTTPS endpoints are allowed for remote hosts.' };
  }

  return { valid: false, reason: `Unsupported protocol "${parsed.protocol}". Only HTTPS is allowed.` };
}

/** True when the URL is safe to open as a documentation / external link. */
export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Merge an existing URL with query params, preserving existing query keys. */
export function withQueryParams(url: string, params: Record<string, string>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null);

  if (entries.length === 0) {
    return url;
  }

  try {
    const parsed = new URL(url);
    for (const [key, value] of entries) {
      parsed.searchParams.set(key, String(value));
    }
    return parsed.toString();
  } catch {
    const separator = url.includes('?') ? '&' : '?';
    const query = entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
    return `${url}${separator}${query}`;
  }
}
