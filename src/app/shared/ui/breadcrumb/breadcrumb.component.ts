import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppIconComponent } from '../icon/icon.component';

export interface BreadcrumbItem {
  label: string;
  url?: string;
  icon?: string;
}

/** Breadcrumb trail with optional router links. */
@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink, AppIconComponent],
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="flex flex-wrap items-center gap-1 text-sm">
        @for (item of items(); track item.label; let last = $last) {
          <li class="flex items-center gap-1">
            @if (item.icon) {
              <app-icon [name]="item.icon" size="13" class="text-muted-foreground" />
            }
            @if (item.url && !last) {
              <a [routerLink]="item.url" class="text-muted-foreground transition-colors hover:text-foreground">
                {{ item.label }}
              </a>
            } @else {
              <span [attr.aria-current]="last ? 'page' : null" [class.text-foreground]="last" [class.text-muted-foreground]="!last" class="font-medium">
                {{ item.label }}
              </span>
            }
            @if (!last) {
              <app-icon name="lucideChevronRight" size="13" class="text-muted-foreground/60" />
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class AppBreadcrumbComponent {
  readonly items = input<BreadcrumbItem[]>([]);
}
