import { Component, inject } from '@angular/core';
import { ThemeService, type ThemePreference } from '../../core/services/theme.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { RecentApisService } from '../../core/services/recent-apis.service';
import { PlaygroundHistoryService } from '../../core/services/playground-history.service';
import { ApiExplorerService } from '../../core/services/api-explorer.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppCardComponent } from '../../shared/ui/card/card.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppBadgeComponent } from '../../shared/ui/badge/badge.component';

type ThemeOption = { value: ThemePreference; label: string; icon: string };

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: 'lucideSun' },
  { value: 'dark', label: 'Dark', icon: 'lucideMoon' },
  { value: 'system', label: 'System', icon: 'lucideMonitor' },
];

/** Application settings: appearance, data and local state management. */
@Component({
  selector: 'app-settings',
  imports: [AppIconComponent, AppCardComponent, AppButtonComponent, AppBadgeComponent],
  template: `
    <div class="mb-6 flex flex-col gap-1">
      <h1 class="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
      <p class="text-sm text-muted-foreground">
        Appearance and local data stored in your browser.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <app-card padding="lg">
        <h2 class="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <app-icon name="lucideMonitor" size="16" class="text-primary" /> Appearance
        </h2>

        <p class="mb-2 text-sm text-muted-foreground">Theme</p>
        <div class="grid grid-cols-3 gap-2">
          @for (option of THEME_OPTIONS; track option.value) {
            <button
              appButton
              variant="outline"
              class="flex-col !h-auto gap-1.5 py-3"
              [class.!border-primary]="theme.preference() === option.value"
              [class.!text-primary]="theme.preference() === option.value"
              (click)="theme.setPreference(option.value)"
              [attr.aria-pressed]="theme.preference() === option.value"
            >
              <app-icon [name]="option.icon" size="18" />
              <span class="text-xs font-medium">{{ option.label }}</span>
            </button>
          }
        </div>

        <div class="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <app-icon name="lucideSparkles" size="14" />
          The current view is <span class="font-medium text-foreground">{{ theme.resolvedTheme() }}</span>.
        </div>
      </app-card>

      <app-card padding="lg">
        <h2 class="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <app-icon name="lucideDatabase" size="16" class="text-primary" /> Local data
        </h2>

        <dl class="divide-y divide-border">
          <div class="flex items-center justify-between gap-3 py-2.5">
            <dt class="text-sm text-muted-foreground">Favorites</dt>
            <dd class="flex items-center gap-2">
              <span appBadge variant="muted">{{ favorites.count() }}</span>
              <button appButton variant="outline" size="sm" [disabled]="favorites.count() === 0" (click)="clearFavorites()">
                Clear
              </button>
            </dd>
          </div>
          <div class="flex items-center justify-between gap-3 py-2.5">
            <dt class="text-sm text-muted-foreground">Recently viewed</dt>
            <dd class="flex items-center gap-2">
              <span appBadge variant="muted">{{ recent.count() }}</span>
              <button appButton variant="outline" size="sm" [disabled]="recent.count() === 0" (click)="recent.clear()">
                Clear
              </button>
            </dd>
          </div>
          <div class="flex items-center justify-between gap-3 py-2.5">
            <dt class="text-sm text-muted-foreground">Playground history</dt>
            <dd class="flex items-center gap-2">
              <span appBadge variant="muted">{{ history.count() }}</span>
              <button appButton variant="outline" size="sm" [disabled]="history.count() === 0" (click)="history.clear()">
                Clear
              </button>
            </dd>
          </div>
        </dl>

        <button appButton variant="danger-outline" size="sm" class="mt-4" (click)="resetAll()">
          <app-icon name="lucideRotateCcw" size="14" /> Reset everything
        </button>
      </app-card>
    </div>
  `,
})
export class SettingsComponent {
  protected readonly theme = inject(ThemeService);
  protected readonly favorites = inject(FavoritesService);
  protected readonly recent = inject(RecentApisService);
  protected readonly history = inject(PlaygroundHistoryService);
  protected readonly explorer = inject(ApiExplorerService);
  private readonly notifications = inject(NotificationService);

  protected readonly THEME_OPTIONS = THEME_OPTIONS;

  protected clearFavorites(): void {
    this.favorites.clear();
    this.notifications.info('Favorites cleared.');
  }

  protected resetAll(): void {
    this.favorites.clear();
    this.recent.clear();
    this.history.clear();
    this.explorer.setQuery('');
    this.explorer.resetFilters();
    this.explorer.setSort('name');
    this.explorer.setView('grid');
    this.theme.setPreference('system');
    this.notifications.success('Everything has been reset.', 'Done');
  }
}
