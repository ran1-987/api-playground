import { Injectable, computed, signal } from '@angular/core';
import { ApiCatalogService } from './api-catalog.service';
import { StorageService } from './storage.service';
import type { ApiCategory } from '../models/api-category';

export const RECENT_LIMIT = 20;
const RECENT_STORAGE_KEY = 'recent-apis';

export interface RecentApiEntry {
  id: string;
  viewedAt: number;
}

export interface RecentApiView {
  id: string;
  name: string;
  category: ApiCategory;
  viewedAt: number;
}

/**
 * Recently viewed APIs, capped at RECENT_LIMIT, persisted to localStorage.
 */
@Injectable({ providedIn: 'root' })
export class RecentApisService {
  readonly entries = signal<RecentApiEntry[]>([]);

  readonly views = computed<RecentApiView[]>(() => {
    const byId = new Map(this.catalog.apis().map((a) => [a.id, a]));
    return this.entries()
      .map((entry) => {
        const api = byId.get(entry.id);
        return api ? { id: api.id, name: api.name, category: api.category, viewedAt: entry.viewedAt } : null;
      })
      .filter((v): v is RecentApiView => !!v);
  });

  readonly count = computed(() => this.entries().length);

  constructor(
    private readonly catalog: ApiCatalogService,
    private readonly storage: StorageService,
  ) {
    this.entries.set(this.restore());
  }

  touch(id: string): void {
    this.entries.update((current) => {
      const next = [{ id, viewedAt: Date.now() }, ...current.filter((e) => e.id !== id)];
      return next.slice(0, RECENT_LIMIT);
    });
    this.persist();
  }

  clear(): void {
    this.entries.set([]);
    this.persist();
  }

  private restore(): RecentApiEntry[] {
    const stored = this.storage.get<RecentApiEntry[]>(RECENT_STORAGE_KEY) ?? [];
    return stored.slice(0, RECENT_LIMIT);
  }

  private persist(): void {
    this.storage.set(RECENT_STORAGE_KEY, this.entries());
  }
}
