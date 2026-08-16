import { Component, computed, inject, input, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { LogoComponent } from '../logo/logo.component';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { RecentApisService } from '../../core/services/recent-apis.service';
import { API_CATEGORIES } from '../../core/models/api-category';
import type { ApiCategory } from '../../core/models/api-category';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, AppIconComponent, LogoComponent],
  template: `
    <div class="flex h-full flex-col">
      <div class="flex h-16 shrink-0 items-center border-b border-border px-5">
        <app-logo />
      </div>

      <nav class="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin" aria-label="Main navigation">
        <p class="sidebar-section-label">Overview</p>
        <ul class="space-y-0.5">
          <li>
            <a routerLink="/dashboard" routerLinkActive="sidebar-active" [routerLinkActiveOptions]="{ exact: true }" (click)="navigate()" class="sidebar-link">
              <app-icon name="lucideLayoutDashboard" size="17" />
              Dashboard
            </a>
          </li>
          <li>
            <a routerLink="/explore" routerLinkActive="sidebar-active" (click)="navigate()" class="sidebar-link">
              <app-icon name="lucideCompass" size="17" />
              Explore APIs
            </a>
          </li>
          <li>
            <a routerLink="/playground" routerLinkActive="sidebar-active" [routerLinkActiveOptions]="{ exact: true }" (click)="navigate()" class="sidebar-link">
              <app-icon name="lucideFlaskConical" size="17" />
              API Playground
            </a>
          </li>
        </ul>

        <p class="sidebar-section-label">Categories</p>
        <ul class="space-y-0.5">
          @for (category of categories(); track category.name) {
            <li>
              <a
                [routerLink]="['/categories', category.name]"
                routerLinkActive="sidebar-active"
                (click)="navigate()"
                class="sidebar-link"
              >
                <app-icon [name]="category.icon" size="17" />
                <span class="flex-1 truncate">{{ category.name }}</span>
                <span class="text-xs tabular-nums text-muted-foreground">{{ count(category.name) }}</span>
              </a>
            </li>
          }
        </ul>

        <p class="sidebar-section-label">My APIs</p>
        <ul class="space-y-0.5">
          <li>
            <a routerLink="/favorites" routerLinkActive="sidebar-active" (click)="navigate()" class="sidebar-link">
              <app-icon name="lucideStar" size="17" />
              <span class="flex-1">Favorites</span>
              <span class="rounded-full bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
                {{ favorites.count() }}
              </span>
            </a>
          </li>
          <li>
            <a routerLink="/recent" routerLinkActive="sidebar-active" (click)="navigate()" class="sidebar-link">
              <app-icon name="lucideClock" size="17" />
              <span class="flex-1">Recently Viewed</span>
              <span class="text-xs tabular-nums text-muted-foreground">{{ recent.count() }}</span>
            </a>
          </li>
        </ul>
      </nav>

      <div class="border-t border-border p-3">
        <a routerLink="/settings" routerLinkActive="sidebar-active" (click)="navigate()" class="sidebar-link">
          <app-icon name="lucideSettings" size="17" />
          Settings
        </a>
        <p class="mt-3 px-3 text-[11px] leading-relaxed text-muted-foreground">
          Free public APIs, no keys required.
        </p>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
  `,
})
export class SidebarComponent {
  readonly navigated = output<void>();

  private readonly router = inject(Router);
  private readonly catalog = inject(ApiCatalogService);
  readonly favorites = inject(FavoritesService);
  readonly recent = inject(RecentApisService);

  readonly categories = computed(() =>
    API_CATEGORIES.filter((c) => this.catalog.categories().has(c.name as ApiCategory)),
  );

  count(category: ApiCategory): number {
    return this.catalog.getByCategory(category).length;
  }

  navigate(): void {
    this.navigated.emit();
  }
}
