import { Component, computed, input, model } from '@angular/core';
import { AppIconButtonComponent } from '../icon-button/icon-button.component';
import { AppButtonComponent } from '../button/button.component';

const WINDOW_SIZE = 5;

/** Compact pagination with prev/next and a windowed page range. */
@Component({
  selector: 'app-pagination',
  imports: [AppIconButtonComponent, AppButtonComponent],
  template: `
    <nav class="flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p class="text-sm text-muted-foreground">
        Showing
        <span class="font-medium text-foreground">{{ start() }}–{{ end() }}</span>
        of
        <span class="font-medium text-foreground">{{ total() }}</span>
      </p>

      <div class="flex items-center gap-1">
        <button appIconButton icon="lucideChevronLeft" size="sm" ariaLabel="Previous page" appTooltip="Previous page" [disabled]="page() <= 1" (click)="setPage(page() - 1)"></button>
        @for (p of pages(); track p) {
          @if (p === '…') {
            <span class="px-1 text-sm text-muted-foreground">…</span>
          } @else {
            <button
              appButton
              [variant]="p === page() ? 'primary' : 'ghost'"
              size="sm"
              [attr.aria-current]="p === page() ? 'page' : null"
              (click)="setPage(p)"
            >
              {{ p }}
            </button>
          }
        }
        <button appIconButton icon="lucideChevronRight" size="sm" ariaLabel="Next page" appTooltip="Next page" [disabled]="page() >= pageCount()" (click)="setPage(page() + 1)"></button>
      </div>
    </nav>
  `,
})
export class AppPaginationComponent {
  readonly page = model(1);
  readonly pageSize = input(12);
  readonly total = input(0);

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));

  readonly start = computed(() => (this.page() - 1) * this.pageSize() + 1);
  readonly end = computed(() => Math.min(this.page() * this.pageSize(), this.total()));

  /** Page numbers to render, with ellipses when the range is large. */
  readonly pages = computed<(number | '…')[]>(() => {
    const count = this.pageCount();
    const current = this.page();
    if (count <= WINDOW_SIZE) {
      return Array.from({ length: count }, (_, i) => i + 1);
    }

    const pages = new Set<number>([1, count, current - 1, current, current + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);

    const result: (number | '…')[] = [];
    let prev = 0;
    for (const p of sorted) {
      if (prev > 0 && p - prev > 1) {
        result.push('…');
      }
      result.push(p);
      prev = p;
    }
    return result;
  });

  protected setPage(page: number): void {
    if (page < 1 || page > this.pageCount()) {
      return;
    }
    this.page.set(page);
  }
}
