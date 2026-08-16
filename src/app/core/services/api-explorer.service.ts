import { Injectable, computed, signal } from '@angular/core';
import { ApiCatalogService } from './api-catalog.service';
import { FavoritesService } from './favorites.service';
import { RecentApisService } from './recent-apis.service';
import { SearchService } from './search.service';
import type { ApiCategory } from '../models/api-category';
import type { CorsSupport, PublicApi, ResponseType } from '../models/public-api';

export type ExplorerSortMode = 'name' | 'category' | 'added' | 'popular' | 'featured';
export type ExplorerViewMode = 'grid' | 'list';

export interface ExplorerFilters {
  category: ApiCategory | 'all';
  cors: CorsSupport | 'all';
  https: 'all' | boolean;
  responseType: ResponseType | 'all';
  browserCompatible: 'all' | boolean;
  featured: boolean;
  tags: string[];
}

export const DEFAULT_FILTERS: ExplorerFilters = {
  category: 'all',
  cors: 'all',
  https: 'all',
  responseType: 'all',
  browserCompatible: 'all',
  featured: false,
  tags: [],
};

/**
 * Session-wide explorer state: search query, filters, sort and view mode.
 * Lives at root scope so state survives route navigation.
 */
@Injectable({ providedIn: 'root' })
export class ApiExplorerService {
  readonly query = signal('');
  readonly filters = signal<ExplorerFilters>({ ...DEFAULT_FILTERS });
  readonly sort = signal<ExplorerSortMode>('name');
  readonly view = signal<ExplorerViewMode>('grid');

  readonly results = computed(() => {
    let apis = this.catalog.apis();
    apis = this.applySearch(apis);
    apis = this.applyFilters(apis);
    apis = this.applySort(apis);
    return apis;
  });

  readonly totalResults = computed(() => this.results().length);

  readonly activeFilterCount = computed(() => {
    const f = this.filters();
    let count = 0;
    if (f.category !== 'all') count++;
    if (f.cors !== 'all') count++;
    if (f.https !== 'all') count++;
    if (f.responseType !== 'all') count++;
    if (f.browserCompatible !== 'all') count++;
    if (f.featured) count++;
    count += f.tags.length;
    return count;
  });

  /** Tags available given the current category selection (for the tag filter UI). */
  readonly availableTags = computed(() => {
    const f = this.filters();
    const scope = f.category === 'all' ? this.catalog.apis() : this.catalog.getByCategory(f.category);
    const tags = new Set<string>();
    for (const api of scope) {
      for (const tag of api.tags) {
        tags.add(tag);
      }
    }
    return [...tags].sort();
  });

  readonly allTags = computed(() => {
    const tags = new Set<string>();
    for (const api of this.catalog.apis()) {
      for (const tag of api.tags) {
        tags.add(tag);
      }
    }
    return [...tags].sort();
  });

  constructor(
    private readonly catalog: ApiCatalogService,
    private readonly search: SearchService,
    private readonly favorites: FavoritesService,
    private readonly recent: RecentApisService,
  ) {}

  setQuery(query: string): void {
    this.query.set(query);
  }

  updateFilters(patch: Partial<ExplorerFilters>): void {
    this.filters.update((current) => ({ ...current, ...patch }));
  }

  toggleTag(tag: string): void {
    this.filters.update((current) => ({
      ...current,
      tags: current.tags.includes(tag) ? current.tags.filter((t) => t !== tag) : [...current.tags, tag],
    }));
  }

  resetFilters(): void {
    this.filters.set({ ...DEFAULT_FILTERS });
  }

  setSort(sort: ExplorerSortMode): void {
    this.sort.set(sort);
  }

  setView(view: ExplorerViewMode): void {
    this.view.set(view);
  }

  private applySearch(apis: PublicApi[]): PublicApi[] {
    const query = this.query().trim();
    if (!query) {
      return apis;
    }
    const matches = new Set(this.search.search(query).map((m) => m.api.id));
    return apis.filter((api) => matches.has(api.id));
  }

  private applyFilters(apis: PublicApi[]): PublicApi[] {
    const f = this.filters();

    return apis.filter((api) => {
      if (f.category !== 'all' && api.category !== f.category) return false;
      if (f.cors !== 'all' && api.cors !== f.cors) return false;
      if (f.https !== 'all' && api.https !== f.https) return false;
      if (f.responseType !== 'all' && api.responseType !== f.responseType) return false;
      if (f.browserCompatible !== 'all' && this.catalog.isBrowserCompatible(api) !== f.browserCompatible)
        return false;
      if (f.featured && !api.featured) return false;
      if (f.tags.length > 0 && !f.tags.some((tag) => api.tags.includes(tag))) return false;
      return true;
    });
  }

  private applySort(apis: PublicApi[]): PublicApi[] {
    const mode = this.sort();
    const copy = [...apis];

    switch (mode) {
      case 'category':
        return copy.sort(
          (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
        );
      case 'added': {
        const dateOf = (api: PublicApi) => (api.added ? new Date(api.added).getTime() : 0);
        return copy.sort((a, b) => dateOf(b) - dateOf(a) || a.name.localeCompare(b.name));
      }
      case 'popular': {
        const recency = this.recencyIndex();
        const favorites = new Set(this.favorites.ids());
        return copy.sort(
          (a, b) => this.popularity(b, favorites, recency) - this.popularity(a, favorites, recency),
        );
      }
      case 'featured':
        return copy.sort(
          (a, b) => Number(!!b.featured) - Number(!!a.featured) || a.name.localeCompare(b.name),
        );
      case 'name':
      default:
        return copy.sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  private popularity(
    api: PublicApi,
    favorites: Set<string>,
    recency: Map<string, number>,
  ): number {
    let score = api.tags.length;
    if (api.featured) score += 10;
    if (favorites.has(api.id)) score += 5;
    const recencyIndex = recency.get(api.id);
    if (recencyIndex !== undefined) score += Math.max(0, 3 - recencyIndex);
    return score;
  }

  private recencyIndex(): Map<string, number> {
    const map = new Map<string, number>();
    this.recent.views().forEach((view, index) => {
      map.set(view.id, index);
    });
    return map;
  }
}
