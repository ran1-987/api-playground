import { Component, computed, input } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'danger-outline'
  | 'link';

export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'button[appButton], a[appButton]',
  imports: [AppIconComponent],
  template: `
    @if (loading()) {
      <app-icon name="lucideLoaderCircle" size="16" class="animate-spin" />
    }
    <ng-content />
  `,
  host: { '[class]': 'hostClass()' },
})
export class AppButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly loading = input(false);
  readonly iconOnly = input(false);

  readonly hostClass = computed(
    () =>
      `btn btn-${this.variant()} btn-${this.size()} ${this.iconOnly() ? 'btn-icon' : ''} ${
        this.loading() ? 'btn-loading' : ''
      }`,
  );
}
