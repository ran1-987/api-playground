import { Injectable, computed } from '@angular/core';
import type { PublicApi } from '../models/public-api';
import { ApiCatalogService } from './api-catalog.service';
import { escapeHtml } from '../utils/json-formatter';

export interface SearchResult {
  api: PublicApi;
  score: number;
}

const WEIGHT_NAME = 6;
const WEIGHT_TAG = 4;
const WEIGHT_CATEGORY = 3;
const WEIGHT_ENDPOINT = 2;
const WEIGHT_DESCRIPTION = 1;

/**
 * Fast client-side search over the catalog: name, description, category,
 * tags and request endpoints. Returns results ranked by relevance.
 */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly apis = computed(() => this.catalog.apis());

  constructor(private readonly catalog: ApiCatalogService) {}

  /** Tokenized search across all APIs. Empty query returns no matches. */
  search(rawQuery: string): SearchResult[] {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    const tokens = query
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => t.toLowerCase());

    const results: SearchResult[] = [];

    for (const api of this.apis()) {
      const score = this.scoreApi(api, tokens);
      if (score > 0) {
        results.push({ api, score });
      }
    }

    return results.sort((a, b) => b.score - a.score || a.api.name.localeCompare(b.api.name));
  }

  /** Search restricted to a single category. */
  searchInCategory(rawQuery: string, category: string): SearchResult[] {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }
    const tokens = query.split(/\s+/).filter(Boolean).map((t) => t.toLowerCase());
    const results: SearchResult[] = [];

    for (const api of this.apis()) {
      if (api.category !== category) {
        continue;
      }
      const score = this.scoreApi(api, tokens);
      if (score > 0) {
        results.push({ api, score });
      }
    }

    return results.sort((a, b) => b.score - a.score || a.api.name.localeCompare(b.api.name));
  }

  /** Highlight query tokens inside a display string (HTML-safe). */
  highlight(text: string, rawQuery: string): string {
    const query = rawQuery.trim();
    if (!query) {
      return escapeHtml(text);
    }

    const escaped = escapeHtml(text);
    const tokens = query
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => escapeHtml(t.toLowerCase()))
      .sort((a, b) => b.length - a.length);

    let highlighted = escaped;
    for (const token of tokens) {
      if (!token) {
        continue;
      }
      const re = new RegExp(`(${token})`, 'gi');
      highlighted = highlighted.replace(re, '<mark>$1</mark>');
    }
    return highlighted;
  }

  private scoreApi(api: PublicApi, tokens: string[]): number {
    const name = api.name.toLowerCase();
    const category = api.category.toLowerCase();
    const tags = api.tags.map((t) => t.toLowerCase());
    const description = api.description.toLowerCase();
    const endpoints = api.sampleRequests.map((r) => r.url.toLowerCase());

    let score = 0;

    for (const token of tokens) {
      if (name.includes(token)) {
        score += WEIGHT_NAME;
      }
      if (tags.some((t) => t.includes(token) || token.includes(t))) {
        score += WEIGHT_TAG;
      }
      if (category.includes(token)) {
        score += WEIGHT_CATEGORY;
      }
      if (endpoints.some((e) => e.includes(token))) {
        score += WEIGHT_ENDPOINT;
      }
      if (description.includes(token)) {
        score += WEIGHT_DESCRIPTION;
      }
    }

    // Whole-word name matches rank above substring matches.
    if (tokens.some((t) => api.name.toLowerCase() === t)) {
      score += 10;
    }

    return score;
  }
}
