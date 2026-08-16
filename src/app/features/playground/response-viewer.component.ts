import { Component, computed, inject, input, signal } from '@angular/core';
import type { ApiExecutionResponse } from '../../core/models/api-response';
import { formatBytes } from '../../core/utils/json-formatter';
import { copyToClipboard } from '../../core/utils/clipboard';
import { NotificationService } from '../../core/services/notification.service';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppBadgeComponent } from '../../shared/ui/badge/badge.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppCardComponent } from '../../shared/ui/card/card.component';
import { AppTabsComponent, type TabItem } from '../../shared/ui/tabs/tabs.component';
import { AppJsonViewerComponent } from '../../shared/ui/json-viewer/json-viewer.component';
import { AppCodeBlockComponent } from '../../shared/ui/code-block/code-block.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

/** Live response panel: status, timing, body, headers and preview. */
@Component({
  selector: 'app-response-viewer',
  imports: [
    AppIconComponent,
    AppBadgeComponent,
    AppButtonComponent,
    AppCardComponent,
    AppTabsComponent,
    AppJsonViewerComponent,
    AppCodeBlockComponent,
    AppEmptyStateComponent,
  ],
  template: `
    <app-card padding="lg" class="flex min-h-[24rem] flex-col">
      <div class="mb-4 flex flex-wrap items-center gap-2">
        <h2 class="flex items-center gap-2 text-sm font-semibold text-foreground">
          <app-icon name="lucideSquareGanttChart" size="16" class="text-primary" /> Response
        </h2>

        @if (response()) {
          <span class="ml-auto flex items-center gap-2">
            @if (response()!.status !== null) {
              <span appBadge [variant]="response()!.ok ? 'success' : 'error'">
                {{ response()!.status }}
              </span>
            }
            <span class="text-xs text-muted-foreground">
              {{ response()!.timeMs }} ms · {{ formatBytes(response()!.sizeBytes) }}
              @if (response()!.truncated) {
                · truncated
              }
            </span>
            <button appButton variant="ghost" size="sm" (click)="copyResponse()">
              <app-icon name="lucideCopy" size="14" /> Copy
            </button>
          </span>
        }
      </div>

      @if (error()) {
        <div class="mb-4 rounded-lg border border-error/30 bg-error-bg p-4">
          <p class="flex items-start gap-2 text-sm font-medium text-error">
            <app-icon name="lucideCircleAlert" size="17" class="mt-0.5 shrink-0" />
            {{ error()!.message }}
          </p>
          @if (error()!.details) {
            <details class="mt-2">
              <summary class="cursor-pointer text-xs text-muted-foreground">Details</summary>
              <pre class="mt-2 overflow-x-auto rounded-md bg-surface-muted p-3 font-mono text-xs leading-relaxed text-muted-foreground scrollbar-thin">{{ error()!.details }}</pre>
            </details>
          }
        </div>
      }

      @if (!response()) {
        <app-empty-state
          icon="lucidePlay"
          title="Waiting for a request"
          message="Configure the request on the left and hit Send. The response will appear here."
          class="flex-1"
        />
      } @else {
        <app-tabs [tabs]="tabs()" [activeId]="activeTab()" (activeIdChange)="onTabChange($event)" />

        <div class="mt-3 flex-1">
          @if (activeTab() === 'body') {
            @if (response()!.responseType === 'image' && response()!.mediaUrl) {
              <div class="flex max-h-96 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-muted">
                <img [src]="response()!.mediaUrl" alt="Response preview" class="max-h-full max-w-full object-contain" />
              </div>
            } @else if (isObjectBody()) {
              <app-json-viewer [value]="response()!.body" />
            } @else {
              <app-code-block [code]="response()!.rawBody || '(empty body)'" [language]="response()!.responseType === 'xml' ? 'xml' : 'text'" [maxHeight]="'28rem'" />
            }
          } @else if (activeTab() === 'raw') {
            <app-code-block [code]="response()!.rawBody || '(empty body)'" [language]="response()!.responseType === 'xml' ? 'xml' : 'text'" [maxHeight]="'28rem'" />
          } @else if (activeTab() === 'headers') {
            @if (hasHeaders()) {
              <div class="max-h-80 overflow-auto rounded-lg border border-border scrollbar-thin">
                <table class="w-full text-left text-sm">
                  <tbody>
                    @for (entry of headerEntries(); track entry.name) {
                      <tr class="border-b border-border last:border-0">
                        <td class="w-2/5 border-r border-border bg-surface-muted px-3 py-1.5 font-mono text-xs text-muted-foreground">{{ entry.name }}</td>
                        <td class="break-all px-3 py-1.5 font-mono text-xs text-foreground">{{ entry.value }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="text-sm text-muted-foreground">No response headers.</p>
            }
          }
        </div>
      }
    </app-card>
  `,
})
export class ResponseViewerComponent {
  readonly response = input<ApiExecutionResponse | null>(null);

  protected readonly activeTab = signal<'body' | 'raw' | 'headers'>('body');

  protected readonly tabs = computed<TabItem[]>(() => [
    { id: 'body', label: 'Body', icon: 'lucideBraces' },
    { id: 'raw', label: 'Raw', icon: 'lucideCode2' },
    { id: 'headers', label: `Headers (${Object.keys(this.response()?.headers ?? {}).length})`, icon: 'lucideList' },
  ]);

  protected readonly error = computed(() => this.response()?.error ?? null);

  protected readonly headerEntries = computed<{ name: string; value: string }[]>(() =>
    Object.entries(this.response()?.headers ?? {}).map(([name, value]) => ({ name, value })),
  );

  protected readonly hasHeaders = computed(() => Object.keys(this.response()?.headers ?? {}).length > 0);

  protected onTabChange(tab: string): void {
    this.activeTab.set(tab as 'body' | 'raw' | 'headers');
  }

  protected isObjectBody(): boolean {
    const body = this.response()?.body;
    return body !== null && typeof body === 'object';
  }

  protected formatBytes(bytes: number): string {
    return formatBytes(bytes);
  }

  protected async copyResponse(): Promise<void> {
    const response = this.response();
    if (!response) return;
    const text = response.rawBody || (response.mediaUrl ? response.mediaUrl : '(empty body)');
    const ok = await copyToClipboard(text);
    if (ok) {
      this.notifications.success('Response copied to clipboard.');
    } else {
      this.notifications.error('Copy failed — try again.', 'Clipboard');
    }
  }

  private readonly notifications = inject(NotificationService);
}
