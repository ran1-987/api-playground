import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppIconComponent } from '../../../shared/ui/icon/icon.component';
import { AppBadgeComponent } from '../../../shared/ui/badge/badge.component';
import { AppButtonComponent } from '../../../shared/ui/button/button.component';
import { AppCardComponent } from '../../../shared/ui/card/card.component';
import { FavoritesService } from '../../../core/services/favorites.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SearchService } from '../../../core/services/search.service';
import { CATEGORY_MAP } from '../../../core/models/api-category';
import type { PublicApi } from '../../../core/models/public-api';
import { ApiBadgesComponent } from './api-badges.component';
import { FavoriteToggleComponent } from './favorite-toggle.component';
import { MoreMenuComponent } from './more-menu.component';

/** Reusable API card used across explorer, categories and lists. */
@Component({
  selector: 'app-api-card',
  imports: [
    RouterLink,
    AppIconComponent,
    AppBadgeComponent,
    AppButtonComponent,
    AppCardComponent,
    ApiBadgesComponent,
    FavoriteToggleComponent,
    MoreMenuComponent,
  ],
  template: `
    @if (variant() === 'grid') {
      <app-card padding="md" [hover]="true" class="flex h-full flex-col">
        @defer {
          @if (api().featured) {
            <span class="absolute -right-px -top-px rounded-bl-xl rounded-tr-xl bg-gradient-to-r from-primary to-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Featured
            </span>
          }
        }
        <div class="flex items-start gap-3">
          <a
            [routerLink]="['/apis', api().id]"
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-card transition-transform duration-200 hover:scale-105"
            [class]="categoryMeta().gradient"
            [attr.aria-label]="api().name + ' details'"
          >
            <app-icon [name]="categoryMeta().icon" size="21" strokeWidth="1.9" />
          </a>
          <div class="min-w-0 flex-1">
            <a [routerLink]="['/apis', api().id]" class="block truncate text-sm font-semibold text-foreground hover:text-primary">
              <span [innerHTML]="highlightedName()"></span>
            </a>
            <p class="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <app-icon [name]="categoryMeta().icon" size="12" />
              {{ api().category }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-0.5">
            <favorite-toggle [api]="api()" />
            <more-menu [api]="api()" (copied)="onCopied($event)" />
          </div>
        </div>

        <p class="mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-muted-foreground">
          {{ api().description }}
        </p>

        <div class="mt-3 flex flex-wrap items-center gap-1.5">
          <api-badges [api]="api()" />
        </div>

        @if (api().tags.length > 0) {
          <div class="mt-3 flex flex-wrap gap-1.5">
            @for (tag of api().tags.slice(0, 3); track tag) {
              <span class="rounded-md bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                #{{ tag }}
              </span>
            }
          </div>
        }

        <div class="mt-auto flex items-center gap-2 pt-4">
          <a appButton variant="outline" size="sm" class="flex-1" [routerLink]="['/apis', api().id]">
            <app-icon name="lucideEye" size="14" /> View
          </a>
          @if (api().sampleRequests.length > 0) {
            <a appButton variant="primary" size="sm" class="flex-1" [routerLink]="['/playground', api().id]">
              <app-icon name="lucideZap" size="14" /> Try API
            </a>
          } @else {
            <button appButton variant="primary" size="sm" class="flex-1" disabled title="No sample requests available">
              <app-icon name="lucideZap" size="14" /> Try API
            </button>
          }
          @if (api().documentationUrl) {
            <a
              appIconButton
              icon="lucideExternalLink"
              [ariaLabel]="'Open ' + api().name + ' documentation'" appTooltip="Documentation"
              variant="outline"
              size="sm"
              [href]="api().documentationUrl!"
              target="_blank"
              rel="noopener noreferrer"
            ></a>
          }
        </div>
      </app-card>
    } @else {
      <app-card padding="md" [hover]="true" class="flex flex-col sm:flex-row sm:items-center sm:gap-4">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <a
            [routerLink]="['/apis', api().id]"
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-card"
            [class]="categoryMeta().gradient"
            [attr.aria-label]="api().name + ' details'"
          >
            <app-icon [name]="categoryMeta().icon" size="21" strokeWidth="1.9" />
          </a>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <a [routerLink]="['/apis', api().id]" class="truncate text-sm font-semibold text-foreground hover:text-primary">
                <span [innerHTML]="highlightedName()"></span>
              </a>
              @if (api().featured) {
                <span appBadge variant="primary" icon="lucideSparkles">FEATURED</span>
              }
            </div>
            <p class="mt-0.5 line-clamp-1 text-[13px] text-muted-foreground">{{ api().description }}</p>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-0 sm:shrink-0">
          <api-badges [api]="api()" [compact]="true" />
        </div>

        <div class="mt-3 flex shrink-0 items-center gap-1 sm:mt-0">
          <a appButton variant="ghost" size="sm" [routerLink]="['/apis', api().id]">
            <app-icon name="lucideEye" size="14" /> View
          </a>
          @if (api().sampleRequests.length > 0) {
            <a appButton variant="primary" size="sm" [routerLink]="['/playground', api().id]">
              <app-icon name="lucideZap" size="14" /> Try
            </a>
          }
          <favorite-toggle [api]="api()" />
          <more-menu [api]="api()" (copied)="onCopied($event)" />
        </div>
      </app-card>
    }
  `,
})
export class ApiCardComponent {
  readonly api = input.required<PublicApi>();
  readonly highlightQuery = input('');
  readonly variant = input<'grid' | 'list'>('grid');

  private readonly notifications = inject(NotificationService);
  private readonly search = inject(SearchService);

  readonly categoryMeta = computed(() => CATEGORY_MAP[this.api().category]);

  protected readonly highlightedName = computed(() =>
    this.search.highlight(this.api().name, this.highlightQuery()),
  );

  protected onCopied(message: string): void {
    this.notifications.success(message, 'Copied');
  }
}

