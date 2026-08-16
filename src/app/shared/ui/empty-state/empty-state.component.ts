import { Component, input } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

/** Friendly empty state with icon, title, message and optional actions. */
@Component({
  selector: 'app-empty-state',
  imports: [AppIconComponent],
  template: `
    <div class="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div
        class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface-muted text-muted-foreground"
      >
        <app-icon [name]="icon()" size="26" strokeWidth="1.75" />
      </div>
      <h3 class="mb-1 text-base font-semibold text-foreground">{{ title() }}</h3>
      @if (message()) {
        <p class="mb-5 max-w-sm text-sm text-muted-foreground">{{ message() }}</p>
      } @else {
        <div class="mb-5"></div>
      }
      <ng-content />
    </div>
  `,
})
export class AppEmptyStateComponent {
  readonly icon = input('lucideBox');
  readonly title = input('Nothing here yet');
  readonly message = input('');
}
