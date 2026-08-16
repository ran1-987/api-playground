import { Component, computed, input } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';
import type { ButtonSize, ButtonVariant } from '../button/button.component';
import { TooltipDirective } from '../../directives/tooltip.directive';

/** Square icon-only button. Uses a required aria-label for accessibility. */
@Component({
  selector: 'button[appIconButton], a[appIconButton]',
  imports: [AppIconComponent],
  hostDirectives: [{ directive: TooltipDirective, inputs: ['appTooltip'] }],
  template: `
    <app-icon [name]="icon()" [size]="size() === 'sm' ? '16' : '18'" aria-hidden="true" />
  `,
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-label]': 'ariaLabel()',
    'type': 'button',
  },
})
export class AppIconButtonComponent {
  readonly icon = input.required<string>();
  readonly variant = input<ButtonVariant>('ghost');
  readonly size = input<ButtonSize>('md');
  readonly ariaLabel = input.required<string>();
  readonly disabled = input(false);

  readonly hostClass = computed(
    () => `btn btn-${this.variant()} btn-${this.size()} btn-icon ${this.disabled() ? '' : ''}`,
  );
}
