import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, from, map, mergeMap, Observable, of, timeout, TimeoutError } from 'rxjs';
import type { ApiExecutionError, ApiExecutionResponse, SendRequestConfig } from '../models/api-response';
import type { ResponseType } from '../models/public-api';
import { detectResponseType, formatXml, tryParseJson } from '../utils/json-formatter';
import { validateApiUrl, withQueryParams } from '../utils/url-validator';

const DEFAULT_TIMEOUT_MS = 30_000;
/** Cap displayed response text to keep the UI responsive. */
const MAX_RESPONSE_CHARS = 1_000_000;

/**
 * Executes HTTP requests from the playground against public APIs
 * using Angular HttpClient. Produces structured, friendly results
 * including measured latency, size and a parsed/typed body.
 */
@Injectable({ providedIn: 'root' })
export class ApiExecutionService {
  constructor(private readonly http: HttpClient) {}

  execute(config: SendRequestConfig): Observable<ApiExecutionResponse> {
    const url = withQueryParams(config.url.trim(), config.queryParams);
    const validation = validateApiUrl(url);

    if (!validation.valid) {
      return of(
        this.errorResponse({
          kind: 'invalid-url',
          message: validation.reason ?? 'This URL is not allowed.',
          details: url,
        }),
      );
    }

    const headers = this.sanitizeHeaders(config.headers);
    const body = this.serializeBody(config.body);
    const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const started = performance.now();

    return this.http
      .request(config.method, url, {
        headers,
        body,
        responseType: 'blob',
        observe: 'response',
        withCredentials: false,
      })
      .pipe(
        timeout(timeoutMs),
        mergeMap((response) => from(this.parseResponse(response))),
        map((result) => ({ ...result, timeMs: Math.max(0, Math.round(performance.now() - started)) })),
        catchError((err: unknown) => of(this.mapFailure(err, url))),
      );
  }

  /** Friendly one-liner for a given HTTP status. */
  statusMessage(status: number, statusText?: string): string {
    const known: Record<number, string> = {
      400: 'The server rejected the request as malformed. Review the parameters and request body.',
      401: 'Authentication is required for this endpoint. It may not be public after all.',
      403: 'Access denied. The server refuses to fulfill this request.',
      404: 'Resource not found. The endpoint may have changed or the path is wrong.',
      405: 'Method not allowed. The server does not support this HTTP method.',
      408: 'The server timed out waiting for the request.',
      409: 'The request conflicts with the current state of the resource.',
      415: 'Unsupported media type. Check the Content-Type of the request body.',
      429: 'Rate limited. The API is throttling requests — wait a moment and retry.',
      500: 'Internal server error. The API service hit an unexpected failure.',
      502: 'Bad gateway. The upstream service behind the API is unavailable.',
      503: 'Service unavailable. The API may be down for maintenance — try again shortly.',
      504: 'Gateway timeout. The upstream service took too long to respond.',
    };
    return known[status] ?? `Request failed with HTTP ${status}${statusText ? ` (${statusText})` : ''}.`;
  }

  private async parseResponse(response: {
    status: number;
    statusText: string;
    headers: { get(name: string): string | null; keys(): Iterable<string> };
    body: Blob | null;
  }): Promise<ApiExecutionResponse> {
    const headers = this.flattenHeaders(response.headers);
    const contentType = response.headers.get('content-type') ?? undefined;
    const blob = response.body ?? new Blob();
    const sizeBytes = blob.size;

    const responseType = detectResponseType('', contentType);

    let rawBody = '';
    let body: unknown = null;
    let mediaUrl: string | undefined;
    let truncated = false;

    if (responseType === 'image') {
      mediaUrl = await this.blobToDataUrl(blob);
    } else {
      rawBody = await blob.text();
      truncated = rawBody.length > MAX_RESPONSE_CHARS;
      if (truncated) {
        rawBody = rawBody.slice(0, MAX_RESPONSE_CHARS);
      }
      body = this.parseBody(rawBody, responseType);
    }

    return {
      ok: response.status >= 200 && response.status < 300,
      status: response.status,
      statusText: response.statusText,
      headers,
      body,
      rawBody,
      mediaUrl,
      contentType,
      responseType,
      timeMs: 0,
      sizeBytes,
      truncated,
    };
  }

  private parseBody(rawBody: string, responseType: ResponseType): unknown {
    if (responseType === 'json') {
      return tryParseJson(rawBody);
    }
    if (responseType === 'xml') {
      return formatXml(rawBody);
    }
    return rawBody;
  }

  private mapFailure(err: unknown, url: string): ApiExecutionResponse {
    if (err instanceof TimeoutError) {
      return this.errorResponse({
        kind: 'timeout',
        message: 'The request timed out before the server responded. The service may be slow or unreachable.',
        details: `No response within the configured timeout for ${url}.`,
      });
    }

    if (err instanceof HttpErrorResponse) {
      const { status, statusText } = err;

      if (status === 0) {
        return this.errorResponse({
          kind: 'network',
          message:
            'Unable to call this API from your browser. This may be caused by CORS restrictions or the service being unreachable.',
          details: `The browser blocked the request to ${url}. This usually means the API does not allow cross-origin requests, or the service is offline.`,
        });
      }

      return this.errorResponse({
        kind: 'http',
        message: this.statusMessage(status, statusText),
        status,
        statusText,
        details: `Endpoint: ${url}\nThe server responded with HTTP ${status}${statusText ? ` ${statusText}` : ''}.`,
      });
    }

    const message = err instanceof Error ? err.message : String(err);
    return this.errorResponse({
      kind: 'network',
      message: 'The request failed unexpectedly. Check your connection and try again.',
      details: message,
    });
  }

  private errorResponse(error: ApiExecutionError): ApiExecutionResponse {
    return {
      ok: false,
      status: error.status ?? null,
      statusText: error.statusText,
      headers: {},
      body: null,
      rawBody: '',
      contentType: undefined,
      responseType: 'text',
      timeMs: 0,
      sizeBytes: 0,
      error,
    };
  }

  private flattenHeaders(headers: {
    get(name: string): string | null;
    keys(): Iterable<string>;
  }): Record<string, string> {
    const result: Record<string, string> = {};
    for (const header of headers.keys()) {
      const value = headers.get(header);
      if (value !== null) {
        result[header.toLowerCase()] = value;
      }
    }
    return result;
  }

  private sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(headers)) {
      const trimmed = value.trim();
      if (key.trim() && trimmed) {
        // Never forward credentials even if a sample defines them.
        if (key.toLowerCase() === 'authorization' || key.toLowerCase() === 'cookie') {
          continue;
        }
        result[key.trim()] = trimmed;
      }
    }
    return result;
  }

  private serializeBody(body: unknown): unknown {
    if (body === undefined || body === null) {
      return undefined;
    }
    if (typeof body === 'string') {
      return body;
    }
    try {
      return JSON.stringify(body);
    } catch {
      return String(body);
    }
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }
}
