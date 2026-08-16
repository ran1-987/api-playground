import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, startWith, Subject } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { AppIconComponent } from '../icon/icon.component';
import { AppBadgeComponent } from '../badge/badge.component';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';
import { CommandPaletteService } from '../../../core/services/command-palette.service';
import { ApiCatalogService } from '../../../core/services/api-catalog.service';
import { RecentApisService } from '../../../core/services/recent-apis.service';
import { SearchService } from '../../../core/services/search.service';
import { API_CATEGORIES } from '../../../core/models/api-category';
import type { PublicApi } from '../../../core/models/public-api';

interface PaletteAction {
  kind: 'page' | 'category' | 'api';
  label: string;
  icon: string;
  sublabel?: string;
  route?: string;
  api?: PublicApi;
  match?: boolean;
}

const PAGES: { label: string; icon: string; route: string }[] = [
  { label: 'Dashboard', icon: 'lucideLayoutDashboard', route: '/dashboard' },
  { label: 'Explore APIs', icon: 'lucideCompass', route: '/explore' },
  { label: 'API Playground', icon: 'lucideFlaskConical', route: '/playground' },
  { label: 'Favorites', icon: 'lucideStar', route: '/favorites' },
  { label: 'Recently Viewed', icon: 'lucideClock', route: '/recent' },
  { label: 'Settings', icon: 'lucideSettings', route: '/settings' },
];

/** Global command palette: Ctrl/Cmd+K quick navigation + API search. */
@Component({
  selector: 'app-command-palette',
  imports: [AppIconComponent, AppBadgeComponent, ClickOutsideDirective],
  template: `
    @if (palette.isOpen()) {
      <div class="fixed inset-0 z-[70]" (appClickOutside)="close()">
        <div class="absolute inset-0 bg-overlay-bg animate-fade-in" (click)="close()"></div>
        <div
          class="absolute inset-x-3 top-[8vh] mx-auto w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface-elevated shadow-popover animate-scale-in"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div class="flex items-center gap-3 border-b border-border px-4">
            <app-icon name="lucideSearch" size="18" class="shrink-0 text-muted-foreground" />
            <input
              #queryInput
              type="text"
              class="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              placeholder="Search APIs, categories, pages…"
              [value]="query()"
              (input)="onInput($event)"
              [attr.aria-label]="'Search'"
            />
            <span class="kbd shrink-0">esc</span>
          </div>

          <div class="max-h-[50vh] overflow-y-auto p-1.5 scrollbar-thin">
            @if (query().trim()) {
              @if (actions().length === 0) {
                <p class="px-3 py-8 text-center text-sm text-muted-foreground">
                  No results for <span class="font-medium text-foreground">"{{ query() }}"</span>
                </p>
              } @else {
                @for (action of actions(); track action.label; let i = $index) {
                  <button
                    class="dropdown-item !py-2"
                    [class]="selectedIndex() === i ? 'bg-hover-bg' : ''"
                    role="option"
                    [attr.aria-selected]="selectedIndex() === i"
                    (mouseenter)="selectedIndex.set(i)"
                    (click)="run(action)"
                  >
                    <app-icon [name]="action.icon" size="16" class="mr-1 text-muted-foreground" />
                    <span class="flex-1 truncate text-left" [innerHTML]="actionLabel(action)"></span>
                    <span appBadge variant="muted">{{ action.kind === 'api' ? action.api!.category : action.kind }}</span>
                  </button>
                }
              }
            } @else {
              <p class="px-3 py-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Quick navigation</p>
              @for (action of quickActions(); track action.route) {
                <button class="dropdown-item !py-2" role="option" (click)="run(action)" (mouseenter)="selectedIndex.set(0)">
                  <app-icon [name]="action.icon" size="16" class="mr-1 text-muted-foreground" />
                  <span class="flex-1 text-left">{{ action.label }}</span>
                </button>
              }
              @if (recentActions().length > 0) {
                <p class="px-3 py-1.5 pt-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Recently viewed</p>
                @for (action of recentActions(); track action.label) {
                  <button class="dropdown-item !py-2" role="option" (click)="run(action)" (mouseenter)="selectedIndex.set(0)">
                    <app-icon [name]="action.icon" size="16" class="mr-1 text-muted-foreground" />
                    <span class="flex-1 truncate text-left">{{ action.label }}</span>
                    <span appBadge variant="muted">{{ action.api!.category }}</span>
                  </button>
                }
              }
            }
          </div>

          <div class="flex items-center gap-3 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
            <span class="flex items-center gap-1"><span class="kbd">↑</span><span class="kbd">↓</span> navigate</span>
            <span class="flex items-center gap-1"><span class="kbd">↵</span> open</span>
            <span class="ml-auto hidden sm:flex items-center gap-1">
              <app-icon name="lucideCommand" size="12" /> Ctrl+K to open
            </span>
          </div>
        </div>
      </div>
    }
  `,
})
export class CommandPaletteComponent {
  readonly palette = inject(CommandPaletteService);
  readonly selectedIndex = signal(0);

  private readonly router = inject(Router);
  private readonly search = inject(SearchService);
  private readonly catalog = inject(ApiCatalogService);
  private readonly recent = inject(RecentApisService);
  private readonly querySubject = new Subject<string>();
  private queryInput: HTMLInputElement | null = null;

  readonly query = toSignal(
    this.querySubject.pipe(startWith(''), debounceTime(120), distinctUntilChanged()),
    { initialValue: '' },
  );

  readonly apiResults = computed(() => this.search.search(this.query()));

  readonly actions = computed<PaletteAction[]>(() => {
    const q = this.query().trim().toLowerCase();
    const actions: PaletteAction[] = [];

    if (!q) {
      return actions;
    }

    const pages = PAGES.filter(
      (p) => p.label.toLowerCase().includes(q) || p.route.includes(q),
    ).map<PaletteAction>((p) => ({ kind: 'page', label: p.label, icon: p.icon, route: p.route, match: true }));

    const categories = API_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q)).map<PaletteAction>(
      (c) => ({ kind: 'category', label: c.name, icon: c.icon, route: `/categories/${c.name}`, match: true }),
    );

    const apis = this.apiResults().slice(0, 8).map<PaletteAction>((r) => ({
      kind: 'api',
      label: r.api.name,
      icon: 'lucideBox',
      sublabel: r.api.description,
      route: `/apis/${r.api.id}`,
      api: r.api,
      match: true,
    }));

    return [...pages, ...categories, ...apis];
  });

  readonly quickActions = computed<PaletteAction[]>(() =>
    PAGES.map<PaletteAction>((p) => ({ kind: 'page', label: p.label, icon: p.icon, route: p.route })),
  );

  readonly recentActions = computed<PaletteAction[]>(() =>
    this.recent
      .views()
      .slice(0, 5)
      .map((view) => {
        const api = this.catalog.getById(view.id);
        return api
          ? {
              kind: 'api' as const,
              label: view.name,
              icon: 'lucideBox',
              route: `/apis/${view.id}`,
              api,
            }
          : null;
      })
      .filter((a): a is Exclude<typeof a, null> => a !== null),
  );

  constructor() {
    document.addEventListener('keydown', this.onGlobalKeydown);

    effect(() => {
      if (this.palette.isOpen()) {
        this.selectedIndex.set(0);
        setTimeout(() => {
          this.queryInput?.focus();
        }, 0);
      }
    });
  }

  protected onInput(event: Event): void {
    this.querySubject.next((event.target as HTMLInputElement).value);
    this.selectedIndex.set(0);
  }

  protected actionLabel(action: PaletteAction): string {
    if (!action.match) {
      return action.label;
    }
    return this.search.highlight(action.label, this.query());
  }

  protected run(action: PaletteAction): void {
    this.palette.close();
    if (action.route) {
      void this.router.navigateByUrl(action.route);
    }
  }

  protected close(): void {
    this.palette.close();
  }

  private readonly onGlobalKeydown = (event: KeyboardEvent): void => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.palette.toggle();
      return;
    }

    if (!this.palette.isOpen()) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.palette.close();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.selectedIndex.update((i) => Math.min(i + 1, Math.max(0, this.actions().length - 1)));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.selectedIndex.update((i) => Math.max(i - 1, 0));
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const action = this.actions()[this.selectedIndex()];
      if (action) {
        this.run(action);
      }
    }
  };
}
