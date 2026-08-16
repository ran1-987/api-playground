import { Injectable, computed, signal } from '@angular/core';
import { ApiCatalogService } from './api-catalog.service';
import { StorageService } from './storage.service';

const FAVORITES_STORAGE_KEY = 'favorites';

/**
 * Favorites persisted to localStorage, exposed as reactive signals.
 * Order reflects insertion order (most recently added first).
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly favoriteIds = signal<string[]>([]);

  readonly ids = computed(() => this.favoriteIds());

  /** Full API objects, preserving favorite order. */
  readonly apis = computed(() => {
    const ids = this.favoriteIds();
    const byId = new Map(this.catalog.apis().map((a) => [a.id, a]));
    return ids.map((id) => byId.get(id)).filter((a): a is NonNullable<typeof a> => !!a);
  });

  readonly count = computed(() => this.favoriteIds().length);

  readonly isFavorite = computed(() => {
    const set = new Set(this.favoriteIds());
    return (id: string) => set.has(id);
  });

  constructor(
    private readonly catalog: ApiCatalogService,
    private readonly storage: StorageService,
  ) {
    this.favoriteIds.set(this.restore());
  }

  has(id: string): boolean {
    return this.favoriteIds().includes(id);
  }

  toggle(id: string): boolean {
    return this.has(id) ? this.remove(id) : this.add(id);
  }

  add(id: string): boolean {
    if (this.has(id)) {
      return false;
    }
    this.favoriteIds.update((current) => [id, ...current]);
    this.persist();
    return true;
  }

  remove(id: string): boolean {
    if (!this.has(id)) {
      return false;
    }
    this.favoriteIds.update((current) => current.filter((x) => x !== id));
    this.persist();
    return true;
  }

  clear(): void {
    this.favoriteIds.set([]);
    this.persist();
  }

  private restore(): string[] {
    return this.storage.get<string[]>(FAVORITES_STORAGE_KEY) ?? [];
  }

  private persist(): void {
    this.storage.set(FAVORITES_STORAGE_KEY, this.favoriteIds());
  }
}
