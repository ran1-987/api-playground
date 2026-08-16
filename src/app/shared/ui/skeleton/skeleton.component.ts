import { Component, input } from '@angular/core';

/** Loading placeholder block with shimmer. */
@Component({
  selector: 'app-skeleton',
  template: `<div class="skeleton" [class]="class()"></div>`,
})
export class AppSkeletonComponent {
  /** Tailwind sizing classes, e.g. "h-4 w-24". */
  readonly class = input<string>('h-4 w-24');
}
