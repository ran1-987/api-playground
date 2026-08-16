import { Component, inject, input, output } from '@angular/core';
import { Location } from '@angular/common';
import { AppIconComponent } from '../icon/icon.component';
import { AppButtonComponent } from '../button/button.component';

/** Reusable error state with retry and go-back actions. */
@Component({
  selector: 'app-error-state',
  imports: [AppIconComponent, AppButtonComponent],
  template: `
    <div class="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-error-bg text-error">
        <app-icon name="lucideCircleAlert" size="26" strokeWidth="1.75" />
      </div>
      <h3 class="mb-1 text-base font-semibold text-foreground">{{ title() }}</h3>
      @if (message()) {
        <p class="mb-5 max-w-md text-sm text-muted-foreground">{{ message() }}</p>
      } @else {
        <div class="mb-5"></div>
      }
      <div class="flex flex-wrap items-center justify-center gap-2">
        @if (showRetry()) {
          <button appButton variant="primary" size="sm" (click)="retry.emit()">
            <app-icon name="lucideRotateCcw" size="14" /> Try again
          </button>
        }
        <button appButton variant="outline" size="sm" (click)="goBack()">
          <app-icon name="lucideArrowLeft" size="14" /> Go back
        </button>
        <ng-content />
      </div>
    </div>
  `,
})
export class AppErrorStateComponent {
  readonly title = input('Something went wrong');
  readonly message = input('');
  readonly showRetry = input(false);
  readonly retry = output<void>();

  private readonly location = inject(Location);

  goBack(): void {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.location.replaceState('');
    }
  }
}
