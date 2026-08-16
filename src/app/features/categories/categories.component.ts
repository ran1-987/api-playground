import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import type { ApiCategory } from '../../core/models/api-category';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';

/** Grid overview of all categories and their API counts. */
@Component({
  selector: 'app-categories',
  imports: [RouterLink, AppIconComponent],
  template: `
    <div class="mb-6 flex flex-col gap-1">
      <h1 class="text-2xl font-bold tracking-tight text-foreground">Categories</h1>
      <p class="text-sm text-muted-foreground">
        Browse {{ catalog.stats().categories }} categories of free public APIs.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      @for (category of categories(); track category.name) {
        <a
          [routerLink]="['/categories', category.name]"
          class="group flex items-center gap-4 rounded-xl border border-border bg-card-bg p-5 transition-all hover:border-primary/40 hover:bg-hover-bg hover:shadow-card"
        >
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white"
            [class]="category.gradient"
          >
            <app-icon [name]="category.icon" size="22" strokeWidth="1.8" />
          </div>
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-base font-semibold text-foreground group-hover:text-primary">{{ category.name }}</h2>
            <p class="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{{ category.description }}</p>
          </div>
          <span class="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
            <span class="font-semibold tabular-nums text-foreground">{{ count(category.name) }}</span>
            <app-icon name="lucideChevronRight" size="16" class="transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      }
    </div>
  `,
})
export class CategoriesComponent {
  protected readonly catalog = inject(ApiCatalogService);

  protected readonly categories = computed(() =>
    this.catalog
      .usedCategories()
      .map((c) => ({ ...c, count: this.catalog.getByCategory(c.name).length }))
      .sort((a, b) => b.count - a.count),
  );

  protected count(name: string): number {
    return this.catalog.getByCategory(name as ApiCategory).length;
  }
}
