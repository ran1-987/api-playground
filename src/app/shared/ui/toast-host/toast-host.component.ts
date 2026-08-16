import { Component, inject, input, output } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';
import { AppIconButtonComponent } from '../icon-button/icon-button.component';
import { AppButtonComponent } from '../button/button.component';
import { NotificationService, type Toast, type ToastType } from '../../../core/services/notification.service';

const TOAST_ICONS: Record<ToastType, string> = {
  success: 'lucideCheckCircle',
  error: 'lucideXCircle',
  info: 'lucideInfo',
  warning: 'lucideTriangleAlert',
};

const TOAST_COLORS: Record<ToastType, string> = {
  success: 'bg-success-bg text-success',
  error: 'bg-error-bg text-error',
  info: 'bg-info-bg text-info',
  warning: 'bg-warning-bg text-warning',
};

@Component({
  selector: 'app-toast-item',
  imports: [AppIconComponent, AppIconButtonComponent, AppButtonComponent],
  template: `
    <div
      class="pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-xl border border-border bg-surface-elevated p-3.5 pr-9 shadow-popover animate-slide-up"
      role="alert"
    >
      <span [class]="'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ' + iconColor()">
        <app-icon [name]="iconName()" size="14" strokeWidth="2.25" />
      </span>
      <div class="min-w-0 flex-1">
        @if (toast().title) {
          <p class="text-sm font-semibold text-foreground">{{ toast().title }}</p>
        }
        <p class="text-sm text-muted-foreground">{{ toast().message }}</p>
        @if (toast().actionLabel) {
          <button appButton variant="link" size="sm" class="!p-0" (click)="action.emit(toast())">
            {{ toast().actionLabel }}
          </button>
        }
      </div>
      <button
        appIconButton
        icon="lucideX"
        ariaLabel="Dismiss notification"
        size="sm"
        class="absolute right-1.5 top-1.5"
        (click)="dismiss.emit(toast().id)"
      ></button>
      <span class="toast-progress" [style.animation-duration]="toast().duration + 'ms'"></span>
    </div>
  `,
  styles: `
    .toast-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--primary), var(--accent));
      animation-name: toast-progress;
      animation-timing-function: linear;
      animation-fill-mode: forwards;
    }
  `,
})
export class ToastItemComponent {
  readonly toast = input.required<Toast>();
  readonly dismiss = output<number>();
  readonly action = output<Toast>();

  protected iconName(): string {
    return TOAST_ICONS[this.toast().type];
  }

  protected iconColor(): string {
    return TOAST_COLORS[this.toast().type];
  }
}

@Component({
  selector: 'app-toast-host',
  imports: [ToastItemComponent],
  template: `
    <div
      class="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 px-4 pb-4 sm:items-end sm:pr-6"
      aria-live="polite"
      role="region"
      aria-label="Notifications"
    >
      @for (toast of toasts(); track toast.id) {
        <app-toast-item [toast]="toast" (dismiss)="dismiss($event)" (action)="act($event)" />
      }
    </div>
  `,
})
export class ToastHostComponent {
  private readonly notifications = inject(NotificationService);

  readonly toasts = this.notifications.toasts;

  dismiss(id: number): void {
    this.notifications.dismiss(id);
  }

  act(toast: Toast): void {
    toast.onAction?.();
    this.notifications.dismiss(toast.id);
  }
}
