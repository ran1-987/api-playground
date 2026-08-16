import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { RecentApisService } from '../../core/services/recent-apis.service';
import { NotificationService } from '../../core/services/notification.service';
import { CATEGORY_MAP } from '../../core/models/api-category';
import type { PublicApi } from '../../core/models/public-api';
import { formatJson } from '../../core/utils/json-formatter';
import { copyToClipboard } from '../../core/utils/clipboard';
import { AppBreadcrumbComponent, type BreadcrumbItem } from '../../shared/ui/breadcrumb/breadcrumb.component';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppBadgeComponent, type BadgeVariant } from '../../shared/ui/badge/badge.component';
import { AppCardComponent } from '../../shared/ui/card/card.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppIconButtonComponent } from '../../shared/ui/icon-button/icon-button.component';
import { AppCodeBlockComponent } from '../../shared/ui/code-block/code-block.component';
import { AppTabsComponent, type TabItem } from '../../shared/ui/tabs/tabs.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { AppSkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { FavoriteToggleComponent } from '../explorer/api-card/favorite-toggle.component';
import { MoreMenuComponent } from '../explorer/api-card/more-menu.component';
import { ApiBadgesComponent } from '../explorer/api-card/api-badges.component';
import { ApiRequest, ApiParameter } from '../../core/models/api-request';

/** Inline simple key/value table for params and headers. */
@Component({
  selector: 'param-table',
  template: `
    <div class="overflow-x-auto rounded-lg border border-border">
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-border bg-surface-muted text-xs uppercase tracking-wide text-muted-foreground">
            <th class="px-3 py-2 font-medium">Name</th>
            <th class="px-3 py-2 font-medium">Value</th>
            @if (hasDescription()) {
              <th class="px-3 py-2 font-medium">Description</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (param of params(); track $index) {
            <tr class="border-b border-border last:border-0">
              <td class="px-3 py-2 font-medium text-foreground">
                <span class="flex items-center gap-1.5">
                  @if (param.required) {
                    <app-icon name="lucideAsterisk" size="12" class="text-error" title="Required" />
                  }
                  {{ param.name }}
                </span>
              </td>
              <td class="px-3 py-2"><code class="text-xs text-primary">{{ param.value }}</code></td>
              @if (hasDescription()) {
                <td class="px-3 py-2 text-muted-foreground">{{ param.description ?? '—' }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  imports: [AppIconComponent],
})
export class ParamTableComponent {
  readonly params = input.required<ApiParameter[]>();

  protected hasDescription(): boolean {
    return this.params().some((p) => !!p.description);
  }
}

/** Single key/value detail row for the sidebar. */
@Component({
  selector: 'detail-row',
  template: `
    <div class="flex items-center justify-between gap-3">
      <dt class="text-muted-foreground">{{ label() }}</dt>
      <dd class="text-right font-medium text-foreground">{{ value() }}</dd>
    </div>
  `,
  styles: `:host { display: block; }`,
})
export class DetailRowComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
}

/** Full detail view for a single API with its sample requests. */
@Component({
  selector: 'app-api-details',
  imports: [
    RouterLink,
    AppBreadcrumbComponent,
    AppIconComponent,
    AppBadgeComponent,
    AppCardComponent,
    AppButtonComponent,
    AppIconButtonComponent,
    AppCodeBlockComponent,
    AppTabsComponent,
    AppEmptyStateComponent,
    AppSkeletonComponent,
    FavoriteToggleComponent,
    MoreMenuComponent,
    ApiBadgesComponent,
    ParamTableComponent,
    DetailRowComponent,
  ],
  template: `
    @if (notFound()) {
      <app-empty-state icon="lucideSearch" title="API not found" [message]="'We couldn’t find “' + id() + '” in the catalog.'">
        <a appButton variant="primary" routerLink="/explore">
          <app-icon name="lucideArrowLeft" size="15" /> Back to explorer
        </a>
      </app-empty-state>
    } @else if (!api()) {
      <div class="flex flex-col gap-4">
        <app-skeleton class="h-4 w-48" />
        <app-skeleton class="h-10 w-2/3" />
        <app-skeleton class="h-28 w-full" />
      </div>
    } @else {
      <div class="mb-6 flex items-center justify-between gap-3">
        <app-breadcrumb [items]="breadcrumbs()" />
        <more-menu [api]="api()!" (copied)="notifications.success($event)" />
      </div>

      <div class="flex flex-col gap-6 lg:flex-row">
        <div class="min-w-0 flex-1">
          <div class="flex items-start gap-4">
            <div
              class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-elevated"
              [class]="categoryMeta()!.gradient"
            >
              <app-icon [name]="categoryMeta()!.icon" size="30" strokeWidth="1.75" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="text-2xl font-bold tracking-tight text-foreground">{{ api()!.name }}</h1>
                @if (api()!.featured) {
                  <span appBadge variant="primary" icon="lucideSparkles">FEATURED</span>
                }
              </div>
              <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">{{ api()!.description }}</p>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-1.5">
            <api-badges [api]="api()!" />
            @if (api()!.pricing) {
              <span appBadge variant="secondary" icon="lucideCoins">{{ pricingLabel() }}</span>
            }
            @if (api()!.rateLimit) {
              <span appBadge variant="secondary" icon="lucideTimer" title="Rate limit">{{ api()!.rateLimit }}</span>
            }
            @if (api()!.added) {
              <span appBadge variant="muted" icon="lucideCalendar">Added {{ addedLabel() }}</span>
            }
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-2">
            <a appButton variant="primary" [routerLink]="['/playground', api()!.id]">
              <app-icon name="lucideZap" size="16" /> Try it in the playground
            </a>
            <favorite-toggle [api]="api()!" />
            @if (api()!.documentationUrl) {
              <a appButton variant="outline" [href]="api()!.documentationUrl!" target="_blank" rel="noopener noreferrer">
                <app-icon name="lucideExternalLink" size="15" /> Documentation
              </a>
            }
            @if (api()!.websiteUrl) {
              <a appButton variant="ghost" [href]="api()!.websiteUrl!" target="_blank" rel="noopener noreferrer">
                <app-icon name="lucideGlobe" size="15" /> Website
              </a>
            }
          </div>

          @if (api()!.notes && api()!.notes!.length > 0) {
            <app-card padding="md" class="mt-6">
              <h2 class="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                <app-icon name="lucideLightbulb" size="16" class="text-warning" /> Notes
              </h2>
              <ul class="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                @for (note of api()!.notes; track note) {
                  <li>{{ note }}</li>
                }
              </ul>
            </app-card>
          }

          <div class="mt-6">
            <h2 class="mb-3 text-lg font-semibold text-foreground">Sample requests</h2>
            @if (api()!.sampleRequests.length === 0) {
              <app-empty-state icon="lucideFlaskConical" title="No sample requests" message="This API has no bundled sample requests yet." />
            } @else {
              <div class="space-y-4">
                @for (request of api()!.sampleRequests; track request.id) {
                  <app-card padding="md">
                    <div class="mb-3 flex flex-wrap items-center gap-2">
                      <span appBadge [variant]="methodVariant(request.method)" class="uppercase">{{ request.method }}</span>
                      <h3 class="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{{ request.name }}</h3>
                      @if (request.description) {
                        <p class="w-full text-sm text-muted-foreground">{{ request.description }}</p>
                      }
                    </div>

                    <app-tabs [tabs]="requestTabs(request)" [activeId]="requestActiveTab()" (activeIdChange)="requestTab.set($event)" />

                    <div class="mt-3">
                      @if (requestTab() === 'url') {
                        <app-code-block language="text" [code]="request.url" [maxHeight]="'16rem'" />
                      } @else if (requestTab() === 'params') {
                        @if (request.queryParams?.length) {
                          <param-table [params]="request.queryParams" />
                        } @else {
                          <p class="text-sm text-muted-foreground">No query parameters.</p>
                        }
                      } @else if (requestTab() === 'headers') {
                        @if (request.headers?.length) {
                          <param-table [params]="request.headers" />
                        } @else {
                          <p class="text-sm text-muted-foreground">No headers required.</p>
                        }
                      } @else if (requestTab() === 'body') {
                        <app-code-block language="json" [code]="formatJson(request.body)" [maxHeight]="'16rem'" />
                      } @else if (requestTab() === 'response') {
                        <app-code-block language="json" [code]="formatJson(request.exampleResponse)" title="Example response" [maxHeight]="'24rem'" />
                      }
                    </div>

                    <div class="mt-4 flex items-center gap-2 border-t border-border pt-3">
                      <a appButton variant="primary" size="sm" [routerLink]="['/playground', api()!.id]" [queryParams]="{ request: request.id }">
                        <app-icon name="lucidePlay" size="14" /> Run this request
                      </a>
                      <button appButton variant="outline" size="sm" (click)="copyUrl(request.url)">
                        <app-icon name="lucideCopy" size="14" /> Copy URL
                      </button>
                    </div>
                  </app-card>
                }
              </div>
            }
          </div>
        </div>

        <aside class="w-full shrink-0 lg:w-72">
          <div class="lg:sticky lg:top-20">
            <app-card padding="md">
              <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Base URL</h2>
              <div class="flex items-center gap-2">
                <code class="min-w-0 flex-1 truncate rounded-md bg-surface-muted px-2 py-1.5 text-xs text-primary">
                  {{ api()!.baseUrl }}
                </code>
                <button appIconButton icon="lucideCopy" ariaLabel="Copy base URL" appTooltip="Copy base URL" size="sm" (click)="copyBaseUrl()" ></button>
              </div>
            </app-card>

            <app-card padding="md" class="mt-4">
              <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Details</h2>
              <dl class="space-y-3 text-sm">
                <detail-row label="Authentication" [value]="authLabel()" />
                <detail-row label="API key required" [value]="api()!.apiKeyRequired ? 'Yes' : 'No'" />
                <detail-row label="HTTPS" [value]="api()!.https ? 'Yes' : 'No'" />
                <detail-row label="CORS" [value]="corsLabel()" />
                <detail-row label="Response type" [value]="(api()!.responseType ?? 'json')" />
                <detail-row label="Access" [value]="accessLabel()" />
              </dl>
            </app-card>

            @if (api()!.tags.length > 0) {
              <app-card padding="md" class="mt-4">
                <h2 class="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Tags</h2>
                <div class="flex flex-wrap gap-1.5">
                  @for (tag of api()!.tags; track tag) {
                    <a
                      appBadge
                      variant="secondary"
                      routerLink="/explore"
                      [queryParams]="{ tag }"
                      class="cursor-pointer transition-colors hover:text-primary"
                    >
                      #{{ tag }}
                    </a>
                  }
                </div>
              </app-card>
            }
          </div>
        </aside>
      </div>
    }
  `,
})
export class ApiDetailsComponent {
  readonly id = input.required<string>();

  protected readonly notifications = inject(NotificationService);
  private readonly catalog = inject(ApiCatalogService);
  private readonly recent = inject(RecentApisService);

  protected readonly api = computed<PublicApi | undefined>(() => this.catalog.getById(this.id()));

  protected readonly notFound = computed(() => !this.api());

  protected readonly categoryMeta = computed(() => {
    const api = this.api();
    return api ? CATEGORY_MAP[api.category] : undefined;
  });

  protected readonly requestTab = signal<ApiRequest['id'] | 'params' | 'headers' | 'body' | 'response'>('url');

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Home', url: '/', icon: 'lucideLayoutDashboard' },
    { label: 'Explore', url: '/explore', icon: 'lucideCompass' },
    { label: this.api()?.name ?? 'API', icon: 'lucideFileText' },
  ]);

  constructor() {
    effect(() => {
      const api = this.api();
      if (api) {
        this.recent.touch(api.id);
      }
    });
  }

  protected requestTabs(request: ApiRequest): TabItem[] {
    const tabs: TabItem[] = [
      { id: 'url', label: 'URL', icon: 'lucideLink' },
      { id: 'params', label: 'Params', icon: 'lucideList' },
    ];
    if (request.headers?.length) tabs.push({ id: 'headers', label: 'Headers', icon: 'lucideKey' });
    if (request.body !== undefined) tabs.push({ id: 'body', label: 'Body', icon: 'lucideBraces' });
    if (request.exampleResponse !== undefined)
      tabs.push({ id: 'response', label: 'Response', icon: 'lucideEye' });
    return tabs;
  }

  protected requestActiveTab(): string {
    return this.requestTab();
  }

  protected methodVariant(method: ApiRequest['method']): BadgeVariant {
    return method === 'GET' ? 'primary' : method === 'POST' ? 'accent' : method === 'DELETE' ? 'error' : 'warning';
  }

  protected pricingLabel(): string {
    return this.api()!.pricing ?? '';
  }

  protected addedLabel(): string {
    const added = this.api()!.added;
    if (!added) return '';
    try {
      return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(added));
    } catch {
      return added;
    }
  }

  protected authLabel(): string {
    const api = this.api()!;
    return api.auth === 'none' ? 'None' : api.auth === 'apiKey' ? 'API key' : api.auth === 'oauth' ? 'OAuth' : 'Other';
  }

  protected corsLabel(): string {
    const api = this.api()!;
    return api.cors === 'yes' ? 'Yes' : api.cors === 'no' ? 'No' : 'Unknown';
  }

  protected accessLabel(): string {
    switch (this.catalog.accessLevel(this.api()!)) {
      case 'full':
        return 'Full — browser safe';
      case 'restricted':
        return 'Restricted — server only';
      default:
        return 'Unknown';
    }
  }

  protected async copyBaseUrl(): Promise<void> {
    const ok = await copyToClipboard(this.api()!.baseUrl);
    this.notifyCopy(ok, 'Base URL copied');
  }

  protected async copyUrl(url: string): Promise<void> {
    const ok = await copyToClipboard(url);
    this.notifyCopy(ok, 'URL copied');
  }

  private notifyCopy(ok: boolean, message: string): void {
    if (ok) {
      this.notifications.success(message);
    } else {
      this.notifications.error('Copy failed — try again', 'Clipboard');
    }
  }

  protected readonly formatJson = (value: unknown): string => formatJson(value);
}


