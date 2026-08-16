import { Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppIconButtonComponent } from '../../shared/ui/icon-button/icon-button.component';
import { ThemeSelectorComponent } from '../theme-selector/theme-selector.component';
import { CommandPaletteService } from '../../core/services/command-palette.service';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { FavoritesService } from '../../core/services/favorites.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, AppIconComponent, AppIconButtonComponent, ThemeSelectorComponent],
  template: `
    <header
      class="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-navbar-bg px-3 backdrop-blur-md sm:px-5"
    >
      <button
        appIconButton
        icon="lucideMenu"
        ariaLabel="Open navigation menu"
        size="md"
        class="lg:hidden"
        (click)="menuClicked.emit()"
      ></button>

      <button
        type="button"
        class="group flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-border bg-input-bg px-3 text-left text-sm text-muted-foreground transition-colors hover:border-muted-foreground/40 sm:max-w-md"
        (click)="openPalette()"
        [attr.aria-label]="'Search APIs and pages'"
      >
        <app-icon name="lucideSearch" size="16" class="shrink-0" />
        <span class="flex-1 truncate">Search APIs…</span>
        <span class="kbd hidden shrink-0 items-center sm:inline-flex">
          <app-icon name="lucideCommand" size="11" class="mr-0.5" /> K
        </span>
      </button>

      <div class="ml-auto flex items-center gap-0.5 sm:gap-1.5">
        <span
          class="hidden shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground md:inline-flex"
          title="Public APIs in the catalog"
        >
          <app-icon name="lucideBoxes" size="14" class="text-primary" />
          {{ catalog.total() }} APIs
        </span>

        <a routerLink="/favorites" aria-label="View favorites" class="btn btn-ghost btn-md btn-icon relative">
          <app-icon name="lucideStar" size="18" />
          @if (favoriteCount() > 0) {
            <span class="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {{ favoriteCount() }}
            </span>
          }
        </a>

        <app-theme-selector />

        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open API Explorer on GitHub"
          class="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-hover-bg hover:text-foreground"
        >
          <app-icon name="githubIcon" size="18" />
        </a>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  readonly menuClicked = output<void>();

  private readonly palette = inject(CommandPaletteService);
  readonly catalog = inject(ApiCatalogService);
  private readonly favoritesService = inject(FavoritesService);

  readonly favoriteCount = this.favoritesService.count;

  protected openPalette(): void {
    this.palette.open();
  }
}
