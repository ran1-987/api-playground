import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiCatalogService } from '../../core/services/api-catalog.service';
import { ApiExecutionService } from '../../core/services/api-execution.service';
import { NotificationService } from '../../core/services/notification.service';
import { PlaygroundHistoryService, type PlaygroundHistoryEntry } from '../../core/services/playground-history.service';
import type { ApiExecutionResponse, SendRequestConfig } from '../../core/models/api-response';
import { CATEGORY_MAP } from '../../core/models/api-category';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { ApiPickerComponent } from './api-picker.component';
import { RequestBuilderComponent } from './request-builder.component';
import { ResponseViewerComponent } from './response-viewer.component';
import { PlaygroundHistoryComponent } from './playground-history.component';

/**
 * Playground entry point. With no :apiId it shows the API picker;
 * otherwise it renders the request builder + response viewer.
 */
@Component({
  selector: 'app-playground',
  imports: [
    RouterLink,
    AppIconComponent,
    AppButtonComponent,
    ApiPickerComponent,
    RequestBuilderComponent,
    ResponseViewerComponent,
    PlaygroundHistoryComponent,
  ],
  template: `
    @if (!api()) {
      <app-api-picker (select)="selectApi($event)" />
    } @else {
      <div class="mb-6 flex flex-wrap items-center gap-3">
        <a
          appButton
          variant="ghost"
          size="sm"
          routerLink="/explore"
          class="shrink-0"
          aria-label="Back to explorer"
        >
          <app-icon name="lucideArrowLeft" size="15" /> Back
        </a>
        <div class="flex min-w-0 items-center gap-3">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white"
            [class]="categoryMeta()!.gradient"
          >
            <app-icon [name]="categoryMeta()!.icon" size="19" strokeWidth="1.9" />
          </div>
          <div class="min-w-0">
            <h1 class="truncate text-lg font-bold tracking-tight text-foreground">{{ api()!.name }}</h1>
            <p class="truncate text-xs text-muted-foreground">{{ api()!.category }}</p>
          </div>
        </div>
        <div class="ml-auto flex shrink-0 items-center gap-2">
          <a appButton variant="outline" size="sm" [routerLink]="['/apis', api()!.id]">
            <app-icon name="lucideEye" size="14" /> Details
          </a>
          <button appButton variant="ghost" size="sm" (click)="showPicker()">
            <app-icon name="lucideRefreshCw" size="14" /> Switch API
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <app-request-builder [api]="api()!" [initialRequestId]="requestId()" [sending]="sending()" (send)="execute($event)" />
        <div class="flex min-w-0 flex-col gap-4">
          <app-response-viewer [response]="response()" />
          <app-playground-history (replay)="replay($event)" />
        </div>
      </div>
    }
  `,
})
export class PlaygroundComponent {
  readonly apiId = input<string>('');
  readonly request = input<string>('');

  protected readonly sending = signal(false);
  protected readonly response = signal<ApiExecutionResponse | null>(null);

  private readonly router = inject(Router);
  private readonly catalog = inject(ApiCatalogService);
  private readonly execution = inject(ApiExecutionService);
  private readonly notifications = inject(NotificationService);
  private readonly history = inject(PlaygroundHistoryService);

  private currentSubscription: Subscription | null = null;

  protected readonly api = computed(() => (this.apiId() ? this.catalog.getById(this.apiId()) : undefined));

  protected readonly categoryMeta = computed(() => {
    const api = this.api();
    return api ? CATEGORY_MAP[api.category] : undefined;
  });

  protected readonly requestId = computed(() => this.request());

  protected selectApi(id: string): void {
    this.router.navigate(['/playground', id]);
  }

  protected showPicker(): void {
    this.router.navigate(['/playground']);
  }

  protected execute(config: SendRequestConfig): void {
    this.currentSubscription?.unsubscribe();
    this.sending.set(true);
    this.response.set(null);

    this.currentSubscription = this.execution.execute(config).subscribe({
      next: (result) => {
        this.response.set(result);
        this.sending.set(false);
        this.recordHistory(config, result);
        if (!result.ok && result.error) {
          this.notifications.error(result.error.message, `HTTP ${result.status ?? 'error'}`);
        }
      },
      error: (err: unknown) => {
        this.sending.set(false);
        this.notifications.error(err instanceof Error ? err.message : String(err), 'Request failed');
      },
    });
  }

  protected replay(entry: PlaygroundHistoryEntry): void {
    this.execute({
      method: entry.method,
      url: entry.url,
      headers: entry.headers ?? {},
      queryParams: entry.queryParams ?? {},
    });
  }

  private recordHistory(config: SendRequestConfig, result: ApiExecutionResponse): void {
    const api = this.api();
    this.history.add({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      apiId: api?.id,
      apiName: api?.name,
      method: config.method,
      url: config.url,
      headers: config.headers,
      queryParams: config.queryParams,
      status: result.status,
      ok: result.ok,
      timeMs: result.timeMs,
      sizeBytes: result.sizeBytes,
      responseType: result.responseType,
      executedAt: Date.now(),
    });
  }
}
