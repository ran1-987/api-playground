import { Injectable, computed, effect, signal } from '@angular/core';
import { StorageService } from './storage.service';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

interface SystemThemeDetector {
  subscribe(listener: (dark: boolean) => void): () => void;
  getDark(): boolean;
}

/** matchMedia wrapper that is safe to call in non-browser environments. */
class MatchMediaDetector implements SystemThemeDetector {
  private readonly media: MediaQueryList | undefined;

  constructor() {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.media = window.matchMedia('(prefers-color-scheme: dark)');
    }
  }

  getDark(): boolean {
    return this.media?.matches ?? false;
  }

  subscribe(listener: (dark: boolean) => void): () => void {
    if (!this.media) {
      return () => undefined;
    }
    const handler = (event: MediaQueryListEvent) => listener(event.matches);
    this.media.addEventListener('change', handler);
    return () => this.media?.removeEventListener('change', handler);
  }
}

/**
 * Centralized theme state. Exposes:
 *  - preference: 'light' | 'dark' | 'system' (persisted)
 *  - resolvedTheme: computed concrete theme applied to <html>
 * Reacts to OS preference changes while in 'system' mode.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly preference = signal<ThemePreference>('system');

  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const pref = this.preference();
    if (pref === 'system') {
      return this.systemDark() ? 'dark' : 'light';
    }
    return pref;
  });

  private readonly detector: SystemThemeDetector = new MatchMediaDetector();
  private readonly systemDark = signal<boolean>(this.detector.getDark());
  private readonly unsubscribeSystem: () => void;
  private firstApply = true;

  constructor(private readonly storage: StorageService) {
    this.preference.set(this.restorePreference());
    this.unsubscribeSystem = this.detector.subscribe((dark) => {
      this.systemDark.set(dark);
    });

    effect(() => {
      this.applyTheme(this.resolvedTheme());
    });
  }

  setPreference(preference: ThemePreference): void {
    this.preference.set(preference);
    this.storage.set(THEME_STORAGE_KEY, preference);
  }

  toggleTheme(): void {
    const next: ThemePreference = this.resolvedTheme() === 'dark' ? 'light' : 'dark';
    this.setPreference(next);
  }

  cycleTheme(): void {
    const order: ThemePreference[] = ['light', 'dark', 'system'];
    const current = this.preference();
    const next = order[(order.indexOf(current) + 1) % order.length];
    this.setPreference(next);
  }

  private restorePreference(): ThemePreference {
    const stored = this.storage.get<ThemePreference>(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  }

  private applyTheme(resolved: ResolvedTheme): void {
    if (typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;

    // Brief transition only when the resolved theme actually changes.
    const transitioning = !this.firstApply && resolved !== (root.classList.contains('dark') ? 'dark' : 'light');
    if (transitioning) {
      root.classList.add('theme-transitioning');
      window.setTimeout(() => root.classList.remove('theme-transitioning'), 260);
    }

    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
    this.firstApply = false;
  }
}
