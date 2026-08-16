import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
  /** Action label + handler for actionable toasts. */
  actionLabel?: string;
  onAction?: () => void;
}

export const DEFAULT_TOAST_DURATION = 4000;
export const ERROR_TOAST_DURATION = 6000;

/**
 * Lightweight in-memory toast/notification queue.
 * The ToastHost component renders `toasts()` and animates dismissal.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly toasts = signal<Toast[]>([]);

  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(toast: Omit<Toast, 'id' | 'duration'> & { duration?: number }): void {
    const id = this.nextId++;
    const duration = toast.duration ?? DEFAULT_TOAST_DURATION;
    this.toasts.update((current) => [...current, { ...toast, id, duration }]);
    this.scheduleDismiss(id, duration);
  }

  success(message: string, title?: string): void {
    this.show({ type: 'success', message, title });
  }

  error(message: string, title?: string): void {
    this.show({ type: 'error', message, title, duration: ERROR_TOAST_DURATION });
  }

  info(message: string, title?: string): void {
    this.show({ type: 'info', message, title });
  }

  warning(message: string, title?: string): void {
    this.show({ type: 'warning', message, title });
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.toasts.update((current) => current.filter((t) => t.id !== id));
  }

  clear(): void {
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    this.timers.clear();
    this.toasts.set([]);
  }

  private scheduleDismiss(id: number, duration: number): void {
    const timer = setTimeout(() => this.dismiss(id), duration);
    this.timers.set(id, timer);
  }
}
