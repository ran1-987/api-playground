import { Component, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiExplorerService, type ExplorerSortMode } from '../../core/services/api-explorer.service';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppSelectComponent, type SelectOption } from '../../shared/ui/select/select.component';
import { AppIconButtonComponent } from '../../shared/ui/icon-button/icon-button.component';
import { AppPaginationComponent } from '../../shared/ui/pagination/pagination.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { ExplorerFiltersComponent } from './explorer-filters/explorer-filters.component';
import { ApiCardComponent } from './api-card/api-card.component';
import { ApiCatalogService } from '../../core/services/api-catalog.service';

const PAGE_SIZE = 12;

/** Discovery page: search + filter the API catalog. */
@Component({
  selector: 'app-explorer',
  imports: [
    AppIconComponent,
    AppSelectComponent,
    AppIconButtonComponent,
    AppPaginationComponent,
    AppEmptyStateComponent,
    ExplorerFiltersComponent,
    ApiCardComponent,
  ],
  template: `
    <div class="mb-6 flex flex-col gap-1">
      <h1 class="text-2xl font-bold tracking-tight text-foreground">Explore Free APIs</h1>
      <p class="text-sm text-muted-foreground">
        {{ catalog.total() }} public APIs, no API keys required. Search, filter and test them in the browser.
      </p>
    </div>

    <div class="relative mb-6">
      <app-icon
        name="lucideSearch"
        size="18"
        class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        class="input h-12 pl-11 text-base"
        placeholder="Search by name, description or tag… (e.g. weather, jokes, dogs)"
        [value]="searchInput()"
        (input)="onSearchInput($event)"
        aria-label="Search APIs"
      />
    </div>

    <app-explorer-filters />

    <div class="mb-4 mt-6 flex flex-wrap items-center gap-3">
      <p class="text-sm text-muted-foreground">
        <span class="font-semibold text-foreground">{{ explorer.totalResults() }}</span>
        {{ explorer.totalResults() === 1 ? 'API' : 'APIs' }}
        @if (searchActive()) {
          matching “{{ explorer.query() }}”
        }
      </p>

      <div class="ml-auto flex items-center gap-2">
        <app-select
          label=""
          [options]="sortOptions()"
          [value]="explorer.sort()"
          (valueChange)="setSort($event)"
          class="w-44"
        />
        <div class="flex overflow-hidden rounded-lg border border-border bg-surface-muted">
          <button appIconButton icon="lucideLayoutGrid" size="sm" ariaLabel="Grid view" appTooltip="Grid view" class="!rounded-none !border-0" [class.bg-hover-bg]="explorer.view() === 'grid'" (click)="explorer.setView('grid')"></button>
          <button appIconButton icon="lucideList" size="sm" ariaLabel="List view" appTooltip="List view" class="!rounded-none !border-0" [class.bg-hover-bg]="explorer.view() === 'list'" (click)="explorer.setView('list')"></button>
        </div>
      </div>
    </div>

    @if (explorer.totalResults() === 0) {
      <app-empty-state icon="lucideSearch" title="No APIs found" [message]="emptyMessage()">
        <button appButton variant="primary" (click)="clearAll()">
          <app-icon name="lucideRotateCcw" size="15" /> Reset search and filters
        </button>
      </app-empty-state>
    } @else {
      @if (explorer.view() === 'grid') {
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          @for (api of pagedResults(); track api.id) {
            <app-api-card [api]="api" [highlightQuery]="explorer.query()" variant="grid" />
          }
        </div>
      } @else {
        <div class="flex flex-col gap-3">
          @for (api of pagedResults(); track api.id) {
            <app-api-card [api]="api" [highlightQuery]="explorer.query()" variant="list" />
          }
        </div>
      }

      @if (explorer.totalResults() > PAGE_SIZE) {
        <div class="mt-8">
          <app-pagination [page]="page()" (pageChange)="page.set($event)" [pageSize]="PAGE_SIZE" [total]="explorer.totalResults()" />
        </div>
      }
    }
  `,
})
export class ExplorerComponent {
  protected readonly explorer = inject(ApiExplorerService);
  protected readonly catalog = inject(ApiCatalogService);
  protected readonly PAGE_SIZE = PAGE_SIZE;

  /** Immediate (un-debounced) input value for responsive typing. */
  protected readonly searchInput = signal(this.explorer.query());
  protected readonly page = signal(1);

  private readonly query$ = toObservable(this.searchInput).pipe(
    debounceTime(180),
    distinctUntilChanged(),
  );

  constructor() {
    this.query$.subscribe((value) => {
      this.explorer.setQuery(value);
      this.page.set(1);
    });
  }

  protected readonly loading = computed(() => false);

  protected readonly searchActive = computed(
    () => this.explorer.query().trim().length > 0,
  );

  protected readonly pagedResults = computed(() => {
    const results = this.explorer.results();
    const start = (this.page() - 1) * PAGE_SIZE;
    return results.slice(start, start + PAGE_SIZE);
  });

  protected readonly sortOptions = computed<SelectOption[]>(() => [
    { value: 'name', label: 'Name (A–Z)' },
    { value: 'category', label: 'Category' },
    { value: 'added', label: 'Recently added' },
    { value: 'popular', label: 'Popular' },
    { value: 'featured', label: 'Featured first' },
  ]);

  protected readonly emptyMessage = computed(() =>
    this.searchActive() || this.explorer.activeFilterCount() > 0
      ? 'Try adjusting your search or clearing some filters.'
      : 'The catalog is empty right now.',
  );

  protected onSearchInput(event: Event): void {
    this.searchInput.set((event.target as HTMLInputElement).value);
  }

  protected setSort(value: string): void {
    this.explorer.setSort(value as ExplorerSortMode);
  }

  protected clearAll(): void {
    this.searchInput.set('');
    this.explorer.setQuery('');
    this.explorer.resetFilters();
    this.page.set(1);
  }
}
