import { Component, computed, inject, output, signal } from '@angular/core';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { CATEGORY_MAP } from '../../core/models/api-category';
import type { PublicApi } from '../../core/models/public-api';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

/** Step-one picker for the playground when no API has been chosen yet. */
@Component({
  selector: 'app-api-picker',
  imports: [AppIconComponent, AppEmptyStateComponent],
  template: `
    <div class="mb-6 flex flex-col gap-1">
      <h1 class="text-2xl font-bold tracking-tight text-foreground">API Playground</h1>
      <p class="text-sm text-muted-foreground">
        Pick an API to build a request and test it live in your browser. No keys, no setup.
      </p>
    </div>

    <div class="relative mb-4">
      <app-icon
        name="lucideSearch"
        size="18"
        class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        class="input h-11 pl-11"
        placeholder="Search APIs…"
        [value]="query()"
        (input)="onSearch($event)"
        aria-label="Search APIs"
      />
    </div>

    @if (filtered().length === 0) {
      <app-empty-state icon="lucideSearch" title="No APIs found" message="Try a different search term." />
    } @else {
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        @for (api of filtered(); track api.id) {
          <button
            type="button"
            class="group flex items-center gap-3 rounded-xl border border-border bg-card-bg p-3 text-left transition-all hover:border-primary/40 hover:bg-hover-bg hover:shadow-card"
            (click)="select.emit(api.id)"
            [attr.aria-label]="'Test ' + api.name"
          >
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white"
              [class]="categoryMeta(api.category).gradient"
            >
              <app-icon [name]="categoryMeta(api.category).icon" size="19" strokeWidth="1.9" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-foreground group-hover:text-primary">
                {{ api.name }}
              </span>
              <span class="block truncate text-xs text-muted-foreground">{{ api.category }} · {{ api.responseType ?? 'json' }}</span>
            </span>
            <app-icon name="lucideChevronRight" size="16" class="shrink-0 text-muted-foreground group-hover:text-primary" />
          </button>
        }
      </div>
    }
  `,
})
export class ApiPickerComponent {
  readonly select = output<string>();

  private readonly catalog = inject(ApiCatalogService);

  protected readonly query = signal('');

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) {
      return this.catalog.apis();
    }
    return this.catalog
      .apis()
      .filter(
        (api) =>
          api.name.toLowerCase().includes(q) ||
          api.category.toLowerCase().includes(q) ||
          api.tags.some((t) => t.toLowerCase().includes(q)),
      );
  });

  protected categoryMeta(category: PublicApi['category']) {
    return CATEGORY_MAP[category];
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
