import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppStatCardComponent } from '../../shared/ui/stat-card/stat-card.component';
import { AppSkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { AppCardComponent } from '../../shared/ui/card/card.component';
import { ApiCardComponent } from '../explorer/api-card/api-card.component';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { RecentApisService } from '../../core/services/recent-apis.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { CATEGORY_MAP, type ApiCategory } from '../../core/models/api-category';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    AppIconComponent,
    AppButtonComponent,
    AppStatCardComponent,
    AppSkeletonComponent,
    AppEmptyStateComponent,
    AppCardComponent,
    ApiCardComponent,
    RelativeTimePipe,
  ],
  template: `
    <div class="space-y-8">
      <section
        class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-indigo-600 to-accent px-6 py-10 text-primary-foreground shadow-elevated sm:px-10"
      >
        <div class="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>
        <div class="pointer-events-none absolute -bottom-24 right-24 h-72 w-72 rounded-full bg-white/5 blur-3xl"></div>

        <div class="relative">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm">
            <app-icon name="lucideSparkles" size="13" />
            {{ stats().total }} free APIs, zero keys required
          </span>
          <h1 class="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Discover, inspect and test free public APIs — right from your browser.
          </h1>
          <p class="mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">
            Browse a curated catalog of APIs that need no authentication and no API keys.
            Open the playground to send live requests and inspect responses instantly.
          </p>
          <div class="mt-7 flex flex-wrap items-center gap-3">
            <a appButton variant="secondary" size="lg" routerLink="/explore">
              <app-icon name="lucideCompass" size="16" /> Explore APIs
            </a>
            <a
              appButton
              variant="ghost"
              size="lg"
              routerLink="/playground"
              class="!border border-white/25 !bg-white/10 !text-primary-foreground hover:!bg-white/20"
            >
              <app-icon name="lucideFlaskConical" size="16" /> Open Playground
            </a>
          </div>
        </div>
      </section>

      @if (catalog.ready()) {
        <section class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Catalog statistics">
          <app-stat-card label="Total APIs" [value]="stats().total.toString()" sub="In the catalog" icon="lucideBoxes" iconClass="bg-primary/10 text-primary" />
          <app-stat-card label="No API Key" [value]="'100%'" sub="Every API is key-free" icon="lucideKey" iconClass="bg-success-bg text-success" />
          <app-stat-card label="HTTPS" [value]="stats().httpsPercent + '%'" sub="Served over HTTPS" icon="lucideLock" iconClass="bg-info-bg text-info" />
          <app-stat-card label="CORS Enabled" [value]="stats().corsPercent + '%'" sub="Callable from the browser" icon="lucideGlobe" iconClass="bg-accent-bg text-accent" />
          <app-stat-card label="No Auth" [value]="stats().noAuthPercent + '%'" sub="Require no authentication" icon="lucideShieldCheck" iconClass="bg-success-bg text-success" />
          <app-stat-card label="Categories" [value]="stats().categories.toString()" sub="To explore" icon="lucideLayoutGrid" iconClass="bg-primary/10 text-primary" />
          <app-stat-card label="Featured" [value]="stats().featured.toString()" sub="Hand-picked APIs" icon="lucideStar" iconClass="bg-warning-bg text-warning" />
          <app-stat-card label="Browser Safe" [value]="stats().browserCompatible.toString()" sub="HTTPS + CORS verified" icon="lucideZap" iconClass="bg-accent-bg text-accent" />
        </section>
      } @else {
        <section class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          @for (_ of [1, 2, 3, 4]; track $index) {
            <app-skeleton class="h-28 w-full" />
          }
        </section>
      }

      <section>
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-foreground">Featured APIs</h2>
            <p class="text-sm text-muted-foreground">Hand-picked, browser-friendly APIs to start with</p>
          </div>
          <a routerLink="/explore" class="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all <app-icon name="lucideArrowRight" size="14" />
          </a>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (api of featured(); track api.id) {
            <app-api-card [api]="api" />
          }
        </div>
      </section>

      <section class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-foreground">Recently viewed</h2>
              <p class="text-sm text-muted-foreground">Pick up where you left off</p>
            </div>
            <a routerLink="/recent" class="text-sm font-medium text-primary hover:underline">See all</a>
          </div>
          @if (recentViews().length > 0) {
            <app-card padding="none">
              <ul class="divide-y divide-divider">
                @for (view of recentViews().slice(0, 5); track view.id) {
                  <li>
                    <a routerLink="/apis/{{ view.id }}" class="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-hover-bg">
                      <span
                        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white"
                        [class]="categoryGradient(view.category)"
                      >
                        <app-icon [name]="categoryIcon(view.category)" size="17" />
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="block truncate text-sm font-medium text-foreground">{{ view.name }}</span>
                        <span class="block text-xs text-muted-foreground">{{ view.category }}</span>
                      </span>
                      <span class="shrink-0 text-xs text-muted-foreground">{{ view.viewedAt | relTime }}</span>
                    </a>
                  </li>
                }
              </ul>
            </app-card>
          } @else {
            <app-card>
              <app-empty-state
                icon="lucideClock"
                title="Nothing viewed yet"
                message="Open an API to start building your history."
              >
                <a appButton variant="primary" size="sm" routerLink="/explore">Explore APIs</a>
              </app-empty-state>
            </app-card>
          }
        </div>

        <div>
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-foreground">Browse by category</h2>
              <p class="text-sm text-muted-foreground">Find the right API for your project</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            @for (category of categories(); track category.name) {
              <a
                routerLink="/categories/{{ category.name }}"
                class="group flex items-center gap-3 rounded-xl border border-border bg-card-bg p-3.5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-elevated"
              >
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white transition-transform group-hover:scale-105"
                  [class]="category.gradient"
                >
                  <app-icon [name]="category.icon" size="17" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium text-foreground">{{ category.name }}</span>
                  <span class="block text-xs text-muted-foreground">{{ count(category.name) }} APIs</span>
                </span>
                <app-icon name="lucideChevronRight" size="15" class="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </a>
            }
          </div>
        </div>
      </section>
    </div>
  `,
})
export class DashboardComponent {
  readonly catalog = inject(ApiCatalogService);
  private readonly recentService = inject(RecentApisService);
  readonly favorites = inject(FavoritesService);

  readonly stats = computed(() => this.catalog.stats());
  readonly featured = this.catalog.featured;
  readonly recentViews = computed(() => this.recentService.views());
  readonly categories = computed(() => this.catalog.usedCategories());

  count(category: ApiCategory): number {
    return this.catalog.getByCategory(category).length;
  }

  categoryIcon(category: string): string {
    return CATEGORY_MAP[category as ApiCategory]?.icon ?? 'lucideBox';
  }

  categoryGradient(category: string): string {
    return CATEGORY_MAP[category as ApiCategory]?.gradient ?? 'from-slate-500 to-gray-600';
  }
}
