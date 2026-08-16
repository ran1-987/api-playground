import { Injectable, computed, signal } from '@angular/core';
import type { ResponseType } from '../models/public-api';

export const HISTORY_LIMIT = 20;

export interface PlaygroundHistoryEntry {
  id: string;
  apiId?: string;
  apiName?: string;
  method: string;
  url: string;
  headers?: Record<string, string>;
  queryParams?: Record<string, string>;
  status: number | null;
  ok: boolean;
  timeMs: number;
  sizeBytes: number;
  responseType: ResponseType;
  executedAt: number;
}

/**
 * In-memory record of playground executions (most recent first).
 * Only valid for the current session.
 */
@Injectable({ providedIn: 'root' })
export class PlaygroundHistoryService {
  readonly entries = signal<PlaygroundHistoryEntry[]>([]);

  readonly count = computed(() => this.entries().length);

  add(entry: PlaygroundHistoryEntry): void {
    this.entries.update((current) => [entry, ...current].slice(0, HISTORY_LIMIT));
  }

  clear(): void {
    this.entries.set([]);
  }
}
