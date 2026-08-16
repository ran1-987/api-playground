import { Component, computed, effect, input, output } from '@angular/core';
import { AppIconButtonComponent } from '../icon-button/icon-button.component';

/** Slide-in side panel used for the mobile navigation drawer. */
@Component({
  selector: 'app-drawer',
  imports: [AppIconButtonComponent],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50">
        <div class="absolute inset-0 bg-overlay-bg animate-fade-in" (click)="requestClose()"></div>
        <div
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title()"
          class="absolute top-0 flex h-full flex-col bg-sidebar-bg shadow-popover"
          [class.left-0]="side() === 'left'"
          [class.right-0]="side() === 'right'"
          [class.animate-slide-in-left]="side() === 'left'"
          [class.animate-slide-in-right]="side() === 'right'"
          [class]="widthClass()"
        >
          @if (title()) {
            <div class="flex items-center justify-between border-b border-border px-4 py-3.5">
              <h2 class="text-sm font-semibold text-foreground">{{ title() }}</h2>
              <button appIconButton icon="lucideX" ariaLabel="Close panel" size="sm" (click)="requestClose()"></button>
            </div>
          }
          <div class="flex-1 overflow-y-auto scrollbar-thin">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class AppDrawerComponent {
  readonly open = input(false);
  readonly title = input<string>('');
  readonly side = input<'left' | 'right'>('left');
  readonly width = input<string>('w-72');
  readonly closeRequested = output<void>();

  protected readonly widthClass = computed(() => this.width());

  protected requestClose(): void {
    this.closeRequested.emit();
  }
}
