import { Component, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { AppDropdownComponent } from '../../../shared/ui/dropdown/dropdown.component';
import { AppIconComponent } from '../../../shared/ui/icon/icon.component';
import { FavoritesService } from '../../../core/services/favorites.service';
import { NotificationService } from '../../../core/services/notification.service';
import type { PublicApi } from '../../../core/models/public-api';
import { copyToClipboard } from '../../../core/utils/clipboard';

/** Kebab menu with per-API quick actions. */
@Component({
  selector: 'more-menu',
  imports: [AppDropdownComponent, AppIconComponent],
  template: `
    <app-dropdown icon="lucideMoreHorizontal" ariaLabel="More actions" align="end" variant="ghost" size="sm" [closeOnSelect]="true">
      <button class="dropdown-item" role="menuitem" (click)="copyLink()">
        <app-icon name="lucideLink" size="15" />
        Copy page link
      </button>
      <button class="dropdown-item" role="menuitem" (click)="copyApiUrl()">
        <app-icon name="lucideCopy" size="15" />
        Copy base URL
      </button>
      <button class="dropdown-item" role="menuitem" (click)="toggleFavorite()">
        <app-icon [name]="isFavorite() ? 'lucideHeartCrack' : 'lucideHeart'" size="15" />
        {{ isFavorite() ? 'Remove from favorites' : 'Add to favorites' }}
      </button>
      @if (api().documentationUrl) {
        <button class="dropdown-item" role="menuitem" (click)="openDocs()">
          <app-icon name="lucideExternalLink" size="15" />
          Open documentation
        </button>
      }
    </app-dropdown>
  `,
})
export class MoreMenuComponent {
  readonly api = input.required<PublicApi>();

  /** Emits the notification message when a copy action succeeds. */
  readonly copied = output<string>();

  private readonly router = inject(Router);
  private readonly favorites = inject(FavoritesService);
  private readonly notifications = inject(NotificationService);

  protected isFavorite(): boolean {
    return this.favorites.has(this.api().id);
  }

  protected async copyLink(): Promise<void> {
    const ok = await copyToClipboard(`${window.location.origin}/apis/${this.api().id}`);
    this.emitCopyResult(ok, 'Page link copied');
  }

  protected async copyApiUrl(): Promise<void> {
    const ok = await copyToClipboard(this.api().baseUrl);
    this.emitCopyResult(ok, 'Base URL copied');
  }

  protected toggleFavorite(): void {
    const added = this.favorites.toggle(this.api().id);
    this.notifications.show({
      type: added ? 'success' : 'info',
      message: added
        ? `${this.api().name} added to favorites`
        : `${this.api().name} removed from favorites`,
    });
  }

  protected openDocs(): void {
    if (this.api().documentationUrl) {
      window.open(this.api().documentationUrl, '_blank', 'noopener');
    }
  }

  private emitCopyResult(ok: boolean, message: string): void {
    if (ok) {
      this.copied.emit(message);
    } else {
      this.notifications.error('Copy failed — try again', 'Clipboard');
    }
  }
}
