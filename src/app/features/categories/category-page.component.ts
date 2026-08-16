import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { CATEGORY_MAP, type ApiCategory } from '../../core/models/api-category';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppBreadcrumbComponent, type BreadcrumbItem } from '../../shared/ui/breadcrumb/breadcrumb.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { ApiCardComponent } from '../explorer/api-card/api-card.component';

/** Single-category listing. */
@Component({
  selector: 'app-category-page',
  imports: [RouterLink, AppIconComponent, AppBreadcrumbComponent, AppEmptyStateComponent, ApiCardComponent],
  template: `
    @if (meta()) {
      <div class="mb-6 flex items-center gap-4">
        <div
          class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-elevated"
          [class]="meta()!.gradient"
        >
          <app-icon [name]="meta()!.icon" size="26" strokeWidth="1.8" />
        </div>
        <div class="min-w-0 flex-1">
          <app-breadcrumb [items]="breadcrumbs()" />
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-foreground">{{ meta()!.name }}</h1>
          <p class="mt-1 text-sm text-muted-foreground">{{ meta()!.description }}</p>
        </div>
        <span class="hidden shrink-0 text-sm text-muted-foreground sm:block">
          {{ apis().length }} {{ apis().length === 1 ? 'API' : 'APIs' }}
        </span>
      </div>

      @if (apis().length === 0) {
        <app-empty-state icon="lucideBox" title="No APIs in this category" message="Try another category.">
          <a appButton variant="primary" routerLink="/categories">
            <app-icon name="lucideArrowLeft" size="15" /> All categories
          </a>
        </app-empty-state>
      } @else {
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          @for (api of apis(); track api.id) {
            <app-api-card [api]="api" variant="grid" />
          }
        </div>
      }
    } @else {
      <app-empty-state icon="lucideSearch" title="Category not found" [message]="'No category named “' + category() + '”.'">
        <a appButton variant="primary" routerLink="/categories">
          <app-icon name="lucideArrowLeft" size="15" /> All categories
        </a>
      </app-empty-state>
    }
  `,
})
export class CategoryPageComponent {
  readonly category = input.required<string>();

  private readonly catalog = inject(ApiCatalogService);

  protected readonly meta = computed(() => CATEGORY_MAP[this.category() as ApiCategory] ?? null);

  protected readonly apis = computed(() => this.catalog.getByCategory(this.category() as ApiCategory));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Home', url: '/', icon: 'lucideLayoutDashboard' },
    { label: 'Categories', url: '/categories', icon: 'lucideLayoutGrid' },
    { label: this.category(), icon: 'lucideBox' },
  ]);
}
