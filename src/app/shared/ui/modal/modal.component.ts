import { Component, computed, effect, inject, input, output } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { AppIconButtonComponent } from '../icon-button/icon-button.component';

export type ModalSize = 'sm' | 'md' | 'lg';

/** Accessible modal dialog with backdrop, Escape-to-close and focus management. */
@Component({
  selector: 'app-modal',
  imports: [AppIconButtonComponent],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-overlay-bg animate-fade-in" (click)="dismiss()"></div>
        <div
          #dialog
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title()"
          (keydown)="onKeydown($event)"
          (click)="stop($event)"
          tabindex="-1"
          [class]="dialogClass()"
          class="relative w-full max-h-[85vh] overflow-y-auto rounded-xl border border-border bg-surface-elevated shadow-popover outline-none animate-scale-in scrollbar-thin"
        >
          @if (title()) {
            <div class="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-surface-elevated/95 px-5 py-3.5 backdrop-blur">
              <h2 class="text-base font-semibold text-foreground">{{ title() }}</h2>
              <button appIconButton icon="lucideX" ariaLabel="Close dialog" size="sm" (click)="dismiss()"></button>
            </div>
          }
          <div class="px-5 py-4">
            <ng-content />
          </div>
          @if (footerTpl) {
            <div class="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
              <ng-content select="[appModalFooter]" />
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class AppModalComponent {
  readonly open = input(false);
  readonly title = input<string>('');
  readonly size = input<ModalSize>('md');
  readonly closeOnBackdrop = input(true);
  readonly closed = output<void>();

  protected footerTpl = false;

  private readonly document = inject(DOCUMENT);

  protected readonly dialogClass = computed(() => {
    const width = this.size() === 'sm' ? 'max-w-md' : this.size() === 'lg' ? 'max-w-3xl' : 'max-w-lg';
    return width;
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.lockScroll(true);
        this.focusDialog();
      } else {
        this.lockScroll(false);
      }
    });
  }

  dismiss(): void {
    if (this.closeOnBackdrop()) {
      this.closed.emit();
    }
  }

  protected stop(event: Event): void {
    event.stopPropagation();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.dismiss();
      return;
    }
    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  private focusDialog(): void {
    requestAnimationFrame(() => {
      const dialog = this.document.querySelector('[role="dialog"][aria-modal="true"]');
      (dialog as HTMLElement | null)?.focus();
    });
  }

  private trapFocus(event: KeyboardEvent): void {
    const dialog = this.document.querySelector('[role="dialog"][aria-modal="true"]');
    if (!dialog) return;
    const focusable = dialog.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && this.document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && this.document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private lockScroll(locked: boolean): void {
    this.document.body.style.overflow = locked ? 'hidden' : '';
  }
}
