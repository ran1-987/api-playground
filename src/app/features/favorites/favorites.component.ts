import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../core/services/favorites.service';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { ApiCardComponent } from '../explorer/api-card/api-card.component';

/** Favorited APIs, most recently added first. */
@Component({
  selector: 'app-favorites',
  imports: [RouterLink, AppIconComponent, AppButtonComponent, AppEmptyStateComponent, ApiCardComponent],
  template: `
    <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-bold tracking-tight text-foreground">Favorites</h1>
        <p class="text-sm text-muted-foreground">
          {{ favorites.count() === 0 ? 'Your saved APIs will live here.' : favorites.count() + ' saved ' + (favorites.count() === 1 ? 'API' : 'APIs') + ' — tap the heart on any card to add or remove.' }}
        </p>
      </div>
      @if (favorites.count() > 0) {
        <button appButton variant="ghost" size="sm" (click)="clearAll()">
          <app-icon name="lucideTrash2" size="14" /> Clear all
        </button>
      }
    </div>

    @if (favorites.count() === 0) {
      <app-empty-state icon="lucideHeart" title="No favorites yet" message="Browse the catalog and tap the heart on any API to keep it here.">
        <a appButton variant="primary" routerLink="/explore">
          <app-icon name="lucideCompass" size="15" /> Explore APIs
        </a>
      </app-empty-state>
    } @else {
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        @for (api of favorites.apis(); track api.id) {
          <app-api-card [api]="api" variant="grid" />
        }
      </div>
    }
  `,
})
export class FavoritesComponent {
  protected readonly favorites = inject(FavoritesService);

  protected clearAll(): void {
    this.favorites.clear();
  }
}
