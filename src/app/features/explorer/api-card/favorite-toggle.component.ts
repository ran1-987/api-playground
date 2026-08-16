import { Component, computed, inject, input } from '@angular/core';
import { AppIconButtonComponent } from '../../../shared/ui/icon-button/icon-button.component';
import { FavoritesService } from '../../../core/services/favorites.service';
import { NotificationService } from '../../../core/services/notification.service';
import type { PublicApi } from '../../../core/models/public-api';

/** Heart icon toggle that adds/removes an API from favorites. */
@Component({
  selector: 'favorite-toggle',
  imports: [AppIconButtonComponent],
  template: `
    <button
      appIconButton
      size="sm"
      [icon]="isFav() ? 'lucideHeart' : 'lucideHeartCrack'"
      [ariaLabel]="isFav() ? 'Remove from favorites' : 'Add to favorites'"
      [appTooltip]="isFav() ? 'Remove from favorites' : 'Add to favorites'"
      class="text-muted-foreground"
      [class.!text-error]="isFav()"
      (click)="toggle()"
    ></button>
  `,
})
export class FavoriteToggleComponent {
  readonly api = input.required<PublicApi>();

  private readonly favorites = inject(FavoritesService);
  private readonly notifications = inject(NotificationService);

  protected readonly isFav = computed(() => this.favorites.has(this.api().id));

  protected toggle(): void {
    const added = this.favorites.toggle(this.api().id);
    this.notifications.show({
      type: added ? 'success' : 'info',
      message: added
        ? `${this.api().name} added to favorites`
        : `${this.api().name} removed from favorites`,
      actionLabel: added ? 'View favorites' : undefined,
    });
  }
}
