import { Component, computed, input, signal } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';
import type { ButtonSize, ButtonVariant } from '../button/button.component';
import type { BadgeVariant } from '../badge/badge.component';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
  /** Optional trailing badge variant/label. */
  badge?: { variant?: BadgeVariant; label: string };
}

/**
 * Accessible dropdown trigger + panel. The panel content is projected;
 * items are typically <button class="dropdown-item" role="menuitem">.
 */
@Component({
  selector: 'app-dropdown',
  imports: [AppIconComponent, ClickOutsideDirective],
  template: `
    <div class="relative" (appClickOutside)="close()">
      <button
        type="button"
        [class]="triggerClass()"
        (click)="toggle()"
        aria-haspopup="menu"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-label]="ariaLabel()"
      >
        @if (icon() && !label()) {
          <app-icon [name]="icon()!" size="16" />
        }
        @if (label()) {
          <span>{{ label() }}</span>
        }
        @if (chevron()) {
          <app-icon
            [name]="'lucideChevronDown'"
            size="14"
            class="text-muted-foreground transition-transform duration-150"
            [class.rotate-180]="isOpen()"
          />
        }
      </button>

      @if (isOpen()) {
        <div
          class="absolute z-40 mt-1.5 min-w-44 origin-top rounded-lg border border-border bg-surface-elevated p-1 shadow-popover animate-scale-in"
          [class.right-0]="align() === 'end'"
          [class.left-0]="align() === 'start'"
          [class.w-64]="width() === 'md'"
          role="menu"
        >
          <ng-content />
        </div>
      }
    </div>
  `,
})
export class AppDropdownComponent {
  readonly label = input<string>('');
  readonly icon = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly align = input<'start' | 'end'>('start');
  readonly width = input<'sm' | 'md'>('sm');
  readonly chevron = input(true);
  readonly variant = input<ButtonVariant>('outline');
  readonly size = input<ButtonSize>('sm');
  readonly closeOnSelect = input(true);

  protected readonly isOpen = signal(false);

  protected readonly triggerClass = computed(() => {
    const base = `btn btn-${this.variant()} btn-${this.size()} ${this.icon() && !this.label() ? 'btn-icon' : ''}`;
    return `${base} ${this.isOpen() ? 'bg-hover-bg' : ''}`;
  });

  toggle(): void {
    this.isOpen.update((open) => !open);
  }

  close(): void {
    this.isOpen.set(false);
  }

  select(): void {
    if (this.closeOnSelect()) {
      this.close();
    }
  }
}
