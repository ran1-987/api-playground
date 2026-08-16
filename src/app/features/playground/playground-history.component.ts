import { Component, inject, output } from '@angular/core';
import { PlaygroundHistoryService, type PlaygroundHistoryEntry } from '../../core/services/playground-history.service';
import { formatBytes } from '../../core/utils/json-formatter';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppBadgeComponent } from '../../shared/ui/badge/badge.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppIconButtonComponent } from '../../shared/ui/icon-button/icon-button.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { AppCardComponent } from '../../shared/ui/card/card.component';

/** Recent playground executions with quick replay. */
@Component({
  selector: 'app-playground-history',
  imports: [
    AppIconComponent,
    AppBadgeComponent,
    AppButtonComponent,
    AppIconButtonComponent,
    AppEmptyStateComponent,
    AppCardComponent,
  ],
  template: `
    <app-card padding="md">
      <div class="mb-3 flex items-center justify-between gap-2">
        <h2 class="flex items-center gap-2 text-sm font-semibold text-foreground">
          <app-icon name="lucideHistory" size="16" class="text-primary" /> History
          @if (history.count() > 0) {
            <span appBadge variant="muted">{{ history.count() }}</span>
          }
        </h2>
        @if (history.count() > 0) {
          <button appButton variant="ghost" size="sm" (click)="history.clear()">
            <app-icon name="lucideTrash2" size="13" /> Clear
          </button>
        }
      </div>

      @if (history.count() === 0) {
        <app-empty-state icon="lucideHistory" title="No requests yet" message="Executed requests appear here for quick replay." />
      } @else {
        <ul class="max-h-72 space-y-1.5 overflow-y-auto scrollbar-thin">
          @for (entry of history.entries(); track entry.id) {
            <li
              class="group flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-2.5 py-2 transition-colors hover:border-primary/40 hover:bg-hover-bg"
            >
              <span
                appBadge
                [variant]="entry.ok ? 'success' : 'error'"
                class="w-12 justify-center font-mono tabular-nums"
              >
                {{ entry.status ?? 'ERR' }}
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate font-mono text-xs text-foreground">
                  <span class="font-semibold uppercase text-primary">{{ entry.method }}</span>
                  {{ entry.url }}
                </p>
                <p class="truncate text-[11px] text-muted-foreground">
                  {{ entry.apiName ?? 'Custom request' }}
                  · {{ entry.timeMs }} ms · {{ formatBytes(entry.sizeBytes) }}
                </p>
              </div>
              <button
                appIconButton
                icon="lucideRotateCcw"
                size="sm"
                ariaLabel="Replay request" appTooltip="Replay"
                (click)="replay.emit(entry)"
              ></button>
            </li>
          }
        </ul>
      }
    </app-card>
  `,
})
export class PlaygroundHistoryComponent {
  protected readonly history = inject(PlaygroundHistoryService);

  readonly replay = output<PlaygroundHistoryEntry>();

  protected formatBytes(bytes: number): string {
    return formatBytes(bytes);
  }
}
