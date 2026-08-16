import type { ResponseType } from './public-api';

export type ApiErrorKind =
  | 'cors'
  | 'network'
  | 'http'
  | 'timeout'
  | 'invalid-url'
  | 'invalid-json'
  | 'unsupported-content';

export interface ApiExecutionError {
  kind: ApiErrorKind;
  /** Human friendly, user-facing message. */
  message: string;
  status?: number;
  statusText?: string;
  /** Technical details shown in collapsed area. */
  details?: string;
}

export interface ApiExecutionResponse {
  ok: boolean;
  status: number | null;
  statusText?: string;
  headers: Record<string, string>;
  body: unknown;
  rawBody: string;
  contentType?: string;
  responseType: ResponseType;
  timeMs: number;
  sizeBytes: number;
  truncated?: boolean;
  /** Data URL for image responses, enabling direct preview. */
  mediaUrl?: string;
  error?: ApiExecutionError;
}

export interface SendRequestConfig {
  method: string;
  url: string;
  headers: Record<string, string>;
  queryParams: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
}
