import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, AppIconComponent],
  template: `
    <footer class="border-t border-border">
      <div class="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
        <p class="text-xs text-muted-foreground">
          Open API Explorer — discover, inspect and test free public APIs from your browser.
        </p>
        <div class="flex items-center gap-4 text-xs text-muted-foreground">
          <a routerLink="/explore" class="transition-colors hover:text-foreground">Explore</a>
          <a routerLink="/playground" class="transition-colors hover:text-foreground">Playground</a>
          <a routerLink="/settings" class="transition-colors hover:text-foreground">Settings</a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <app-icon name="githubIcon" size="13" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
