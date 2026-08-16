import { Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

/** Consistent icon wrapper around ng-icons with accessibility defaults. */
@Component({
  selector: 'app-icon',
  imports: [NgIcon],
  template: `<ng-icon [name]="name()" [size]="size().toString()" [strokeWidth]="strokeWidth().toString()" aria-hidden="true" />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
  `,
})
export class AppIconComponent {
  readonly name = input.required<string>();
  readonly size = input<string | number>('18');
  readonly strokeWidth = input<string | number>(2);
}
