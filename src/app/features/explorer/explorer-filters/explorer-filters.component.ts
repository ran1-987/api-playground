import { Component, computed, inject } from '@angular/core';
import { ApiExplorerService } from '../../../core/services/api-explorer.service';
import { API_CATEGORIES, type ApiCategory } from '../../../core/models/api-category';
import type { CorsSupport, ResponseType } from '../../../core/models/public-api';
import { AppSelectComponent, type SelectOption } from '../../../shared/ui/select/select.component';
import { AppDropdownComponent } from '../../../shared/ui/dropdown/dropdown.component';
import { AppIconComponent } from '../../../shared/ui/icon/icon.component';
import { AppButtonComponent } from '../../../shared/ui/button/button.component';
import { AppBadgeComponent } from '../../../shared/ui/badge/badge.component';
import { AppCardComponent } from '../../../shared/ui/card/card.component';

type CorsFilterValue = 'all' | CorsSupport;
type ResponseTypeFilterValue = 'all' | ResponseType;
type BoolFilterValue = 'all' | 'yes' | 'no';

/** Filter toolbar bound to the shared ApiExplorerService state. */
@Component({
  selector: 'app-explorer-filters',
  imports: [AppSelectComponent, AppDropdownComponent, AppIconComponent, AppButtonComponent, AppBadgeComponent, AppCardComponent],
  template: `
    <app-card padding="md">
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <app-select
          label="Category"
          [options]="categoryOptions()"
          [value]="filters().category"
          (valueChange)="setCategory($event)"
        />
        <app-select
          label="CORS"
          [options]="corsOptions()"
          [value]="filters().cors"
          (valueChange)="setCors($event)"
        />
        <app-select
          label="HTTPS"
          [options]="httpsOptions()"
          [value]="httpsValue()"
          (valueChange)="setBoolFilter('https', $event)"
        />
        <app-select
          label="Response type"
          [options]="responseTypeOptions()"
          [value]="filters().responseType"
          (valueChange)="setResponseType($event)"
        />
        <app-select
          label="Browser safe"
          [options]="browserOptions()"
          [value]="browserValue()"
          (valueChange)="setBoolFilter('browserCompatible', $event)"
        />
        <div class="flex flex-col gap-1.5">
          <span class="mb-1.5 block text-sm font-medium text-foreground">Featured</span>
          <button
            appButton
            variant="outline"
            size="sm"
            class="justify-start"
            (click)="explorer.updateFilters({ featured: !filters().featured })"
            [attr.aria-pressed]="filters().featured"
          >
            <app-icon
              [name]="filters().featured ? 'lucideCheckCircle' : 'lucideCircleDashed'"
              size="15"
              [class]="filters().featured ? 'text-primary' : 'text-muted-foreground'"
            />
            {{ filters().featured ? 'Featured only' : 'Any' }}
          </button>
        </div>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <app-dropdown icon="lucideTags" label="Tags" ariaLabel="Filter by tags" align="start" variant="outline" size="sm">
          <div class="max-h-64 overflow-y-auto">
            @for (tag of explorer.allTags(); track tag) {
              <button
                class="dropdown-item"
                role="menuitemcheckbox"
                [attr.aria-checked]="isTagSelected(tag)"
                (click)="explorer.toggleTag(tag)"
              >
                <app-icon
                  [name]="isTagSelected(tag) ? 'lucideCheckSquare' : 'lucideSquare'"
                  size="15"
                  [class]="isTagSelected(tag) ? 'text-primary' : 'text-muted-foreground'"
                />
                {{ tag }}
              </button>
            }
          </div>
        </app-dropdown>

        <div class="flex flex-wrap items-center gap-1.5">
          @for (tag of filters().tags; track tag) {
            <span appBadge variant="primary" icon="lucideTags">
              {{ tag }}
              <button class="ml-1 inline-flex" (click)="explorer.toggleTag(tag)" aria-label="Remove tag filter">
                <app-icon name="lucideX" size="11" />
              </button>
            </span>
          }
        </div>

        <div class="ml-auto flex items-center gap-2">
          <span class="text-xs text-muted-foreground">
            {{ activeFilterText() }}
          </span>
          @if (explorer.activeFilterCount() > 0) {
            <button appButton variant="ghost" size="sm" (click)="explorer.resetFilters()">
              <app-icon name="lucideRotateCcw" size="14" />
              Clear filters
            </button>
          }
        </div>
      </div>
    </app-card>
  `,
})
export class ExplorerFiltersComponent {
  protected readonly explorer = inject(ApiExplorerService);

  protected readonly filters = this.explorer.filters;

  protected readonly categoryOptions = computed<SelectOption[]>(() => [
    { value: 'all', label: 'All categories' },
    ...API_CATEGORIES.map((c) => ({ value: c.name, label: c.name })),
  ]);

  protected readonly corsOptions = computed<SelectOption[]>(() => [
    { value: 'all', label: 'Any' },
    { value: 'yes', label: 'CORS enabled' },
    { value: 'no', label: 'CORS blocked' },
    { value: 'unknown', label: 'Unknown' },
  ]);

  protected readonly httpsOptions = computed<SelectOption[]>(() => [
    { value: 'all', label: 'Any' },
    { value: 'yes', label: 'HTTPS' },
    { value: 'no', label: 'HTTP only' },
  ]);

  protected readonly browserOptions = computed<SelectOption[]>(() => [
    { value: 'all', label: 'Any' },
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
  ]);

  protected readonly responseTypeOptions = computed<SelectOption[]>(() => [
    { value: 'all', label: 'Any' },
    { value: 'json', label: 'JSON' },
    { value: 'text', label: 'Text' },
    { value: 'xml', label: 'XML' },
    { value: 'image', label: 'Image' },
    { value: 'binary', label: 'Binary' },
  ]);

  protected readonly httpsValue = computed<string>(() =>
    this.filters().https === 'all' ? 'all' : this.filters().https ? 'yes' : 'no',
  );

  protected readonly browserValue = computed<string>(() =>
    this.filters().browserCompatible === 'all'
      ? 'all'
      : this.filters().browserCompatible
        ? 'yes'
        : 'no',
  );

  protected readonly activeFilterText = computed(() => {
    const count = this.explorer.activeFilterCount();
    return count === 0 ? 'No active filters' : `${count} active filter${count === 1 ? '' : 's'}`;
  });

  protected isTagSelected(tag: string): boolean {
    return this.filters().tags.includes(tag);
  }

  protected setBoolFilter(key: 'https' | 'browserCompatible', value: string): void {
    const v: 'all' | boolean = value === 'all' ? 'all' : value === 'yes';
    if (key === 'https') {
      this.explorer.updateFilters({ https: v });
    } else {
      this.explorer.updateFilters({ browserCompatible: v });
    }
  }

  protected setCategory(value: string): void {
    this.explorer.updateFilters({ category: value as ApiCategory | 'all' });
  }

  protected setCors(value: string): void {
    this.explorer.updateFilters({ cors: value as CorsFilterValue });
  }

  protected setResponseType(value: string): void {
    this.explorer.updateFilters({ responseType: value as ResponseTypeFilterValue });
  }
}

