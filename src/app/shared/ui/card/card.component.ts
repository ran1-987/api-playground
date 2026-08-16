import { Component, computed, input } from '@angular/core';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

/** Surface container with border, shadow and optional hover elevation. */
@Component({
  selector: 'app-card',
  template: `<div [class]="wrapperClass()"><ng-content /></div>`,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class AppCardComponent {
  readonly padding = input<CardPadding>('md');
  readonly hover = input(false);
  readonly interactive = input(false);

  readonly wrapperClass = computed(() => {
    const pad =
      this.padding() === 'none' ? '' : this.padding() === 'sm' ? 'p-3' : this.padding() === 'lg' ? 'p-6' : 'p-5';
    return `bg-card-bg border border-border rounded-xl shadow-card ${pad} ${this.hover() ? 'hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200' : ''} ${this.interactive() ? 'cursor-pointer' : ''}`;
  });
}
