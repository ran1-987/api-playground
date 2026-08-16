import { Component, computed, input } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

export type BadgeVariant =
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'primary'
  | 'accent'
  | 'muted'
  | 'outline'
  | 'secondary';

/** Pill-shaped label used for statuses, tags and attributes. */
@Component({
  selector: 'span[appBadge], a[appBadge]',
  imports: [AppIconComponent],
  template: `
    @if (icon()) {
      <app-icon [name]="icon()!" size="12" strokeWidth="2.5" />
    }
    <ng-content />
  `,
  host: {
    '[class]': 'hostClass()',
  },
})
export class AppBadgeComponent {
  readonly variant = input<BadgeVariant>('muted');
  readonly icon = input<string>('');

  readonly hostClass = computed(() => `badge badge-${this.variant()}`);
}
