import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecentApisService } from '../../core/services/recent-apis.service';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

/** Recently viewed APIs with a live relative timestamp. */
@Component({
  selector: 'app-recent',
  imports: [RouterLink, AppIconComponent, AppButtonComponent, AppEmptyStateComponent, RelativeTimePipe],
  template: `
    <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-bold tracking-tight text-foreground">Recently Viewed</h1>
        <p class="text-sm text-muted-foreground">
          APIs you visited while exploring the catalog.
        </p>
      </div>
      @if (recent.count() > 0) {
        <button appButton variant="ghost" size="sm" (click)="recent.clear()">
          <app-icon name="lucideTrash2" size="14" /> Clear history
        </button>
      }
    </div>

    @if (recent.count() === 0) {
      <app-empty-state icon="lucideClock" title="Nothing viewed yet" message="Open an API from the explorer and it will show up here.">
        <a appButton variant="primary" routerLink="/explore">
          <app-icon name="lucideCompass" size="15" /> Explore APIs
        </a>
      </app-empty-state>
    } @else {
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        @for (view of recent.views(); track view.id) {
          <a
            [routerLink]="['/apis', view.id]"
            class="group flex items-center gap-3 rounded-xl border border-border bg-card-bg p-4 transition-all hover:border-primary/40 hover:bg-hover-bg hover:shadow-card"
          >
            <app-icon name="lucideClock" size="16" class="shrink-0 text-muted-foreground" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-foreground group-hover:text-primary">{{ view.name }}</p>
              <p class="mt-0.5 truncate text-xs text-muted-foreground">
                {{ view.category }} · {{ view.viewedAt | relTime }}
              </p>
            </div>
            <app-icon name="lucideArrowUpRight" size="15" class="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        }
      </div>
    }
  `,
})
export class RecentComponent {
  protected readonly recent = inject(RecentApisService);
}
