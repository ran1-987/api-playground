import { Injectable, computed, signal } from '@angular/core';
import { PUBLIC_APIS } from '../../data/public-apis';
import { API_CATEGORIES, type ApiCategory } from '../models/api-category';
import type { PublicApi } from '../models/public-api';

export interface CatalogStats {
  total: number;
  free: number;
  noAuth: number;
  noApiKey: number;
  https: number;
  corsEnabled: number;
  corsUnknown: number;
  browserCompatible: number;
  categories: number;
  featured: number;
  httpsPercent: number;
  corsPercent: number;
  noAuthPercent: number;
}

/**
 * Owns the API catalog. Components never read the data source directly —
 * swap the local catalog for a backend later by replacing the seed here
 * without touching any UI.
 */
@Injectable({ providedIn: 'root' })
export class ApiCatalogService {
  /** Local catalog seed. A future backend can set this via load(). */
  readonly apis = signal<PublicApi[]>(this.seed());

  readonly ready = signal(true);

  readonly total = computed(() => this.apis().length);

  readonly categories = computed(() => {
    const map = new Map<ApiCategory, PublicApi[]>();
    for (const api of this.apis()) {
      const list = map.get(api.category) ?? [];
      list.push(api);
      map.set(api.category, list);
    }
    return map;
  });

  readonly stats = computed<CatalogStats>(() => {
    const apis = this.apis();
    const total = apis.length;
    const count = (predicate: (api: PublicApi) => boolean) => apis.filter(predicate).length;

    const https = count((a) => a.https);
    const corsEnabled = count((a) => a.cors === 'yes');
    const noAuth = count((a) => a.auth === 'none');
    const noApiKey = count((a) => !a.apiKeyRequired);

    return {
      total,
      free: count((a) => a.pricing !== 'paid'),
      noAuth,
      noApiKey,
      https,
      corsEnabled,
      corsUnknown: count((a) => a.cors === 'unknown'),
      browserCompatible: count((a) => this.isBrowserCompatible(a)),
      categories: this.categories().size,
      featured: count((a) => !!a.featured),
      httpsPercent: total ? Math.round((https / total) * 100) : 0,
      corsPercent: total ? Math.round((corsEnabled / total) * 100) : 0,
      noAuthPercent: total ? Math.round((noAuth / total) * 100) : 0,
    };
  });

  readonly featured = computed(() => this.apis().filter((a) => a.featured));

  getById(id: string): PublicApi | undefined {
    return this.apis().find((a) => a.id === id);
  }

  getByCategory(category: ApiCategory): PublicApi[] {
    return this.apis().filter((a) => a.category === category);
  }

  /** Any known client callable? Relies on declared CORS + HTTPS, not magic. */
  isBrowserCompatible(api: PublicApi): boolean {
    if (api.browserCompatible !== undefined) {
      return api.browserCompatible;
    }
    return api.cors === 'yes' && api.https;
  }

  /** Human readable access guidance. */
  accessLevel(api: PublicApi): 'full' | 'restricted' | 'unknown' {
    if (api.cors === 'yes' && api.https) {
      return 'full';
    }
    if (api.cors === 'no') {
      return 'restricted';
    }
    return 'unknown';
  }

  /** Register/replace catalog entries (used when a backend becomes available). */
  load(apis: PublicApi[]): void {
    this.apis.set(apis);
    this.ready.set(true);
  }

  /** All known category metadata (only categories that contain APIs). */
  usedCategories() {
    const used = new Set(this.apis().map((a) => a.category));
    return API_CATEGORIES.filter((c) => used.has(c.name));
  }

  private seed(): PublicApi[] {
    return PUBLIC_APIS;
  }
}
