import { Injectable } from '@angular/core';

const STORAGE_KEY_PREFIX = 'oae:';

/**
 * Thin wrapper around window.localStorage with JSON serialization.
 * Degrades gracefully when storage is unavailable (private mode, SSR, tests).
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly storage: Storage | null;

  constructor() {
    this.storage = this.resolveStorage();
  }

  private resolveStorage(): Storage | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return null;
      }
      const probe = '__oae_storage_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return window.localStorage;
    } catch {
      return null;
    }
  }

  get<T>(key: string): T | null {
    if (!this.storage) {
      return null;
    }
    try {
      const raw = this.storage.getItem(`${STORAGE_KEY_PREFIX}${key}`);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    if (!this.storage) {
      return;
    }
    try {
      this.storage.setItem(`${STORAGE_KEY_PREFIX}${key}`, JSON.stringify(value));
    } catch {
      /* Quota exceeded or storage disabled — ignore, state stays in memory. */
    }
  }

  remove(key: string): void {
    if (!this.storage) {
      return;
    }
    try {
      this.storage.removeItem(`${STORAGE_KEY_PREFIX}${key}`);
    } catch {
      /* ignore */
    }
  }
}
