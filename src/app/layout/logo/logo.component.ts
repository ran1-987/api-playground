import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Brand mark + wordmark. `compact` hides the wordmark (mobile). */
@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  template: `
    <a routerLink="/dashboard" class="flex items-center gap-2.5" [attr.aria-label]="'Open API Explorer home'">
      <span
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-card"
      >
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 7 3.5 12 8 17" />
          <path d="m16 7 4.5 5L16 17" />
          <path d="M13.5 4.5l-3 15" stroke-width="1.8" opacity="0.7" />
        </svg>
      </span>
      @if (!compact()) {
        <span class="flex flex-col leading-none">
          <span class="text-[15px] font-bold tracking-tight text-foreground">Open API Explorer</span>
          <span class="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Discover &amp; Test
          </span>
        </span>
      }
    </a>
  `,
})
export class LogoComponent {
  readonly compact = input(false);
}
