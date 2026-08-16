import { Component, computed, inject } from '@angular/core';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppDropdownComponent } from '../../shared/ui/dropdown/dropdown.component';
import { ThemeService, type ThemePreference } from '../../core/services/theme.service';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  description: string;
  icon: string;
}

const OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light', description: 'Always use the light theme', icon: 'lucideSun' },
  { value: 'dark', label: 'Dark', description: 'Always use the dark theme', icon: 'lucideMoon' },
  { value: 'system', label: 'System', description: 'Follow your operating system', icon: 'lucideMonitor' },
];

/** Appearance switcher for Light / Dark / System. */
@Component({
  selector: 'app-theme-selector',
  imports: [AppIconComponent, AppDropdownComponent],
  template: `
    <app-dropdown
      [icon]="triggerIcon()"
      [ariaLabel]="'Theme: ' + preferenceLabel()"
      align="end"
      [chevron]="false"
      variant="ghost"
      size="md"
    >
      @for (option of options; track option.value) {
        <button
          class="dropdown-item"
          role="menuitemradio"
          [attr.aria-checked]="theme.preference() === option.value"
          (click)="select(option.value)"
        >
          <app-icon [name]="option.icon" size="16" class="text-muted-foreground" />
          <span class="flex-1">
            <span class="block">{{ option.label }}</span>
            <span class="block text-[11px] font-normal text-muted-foreground">{{ option.description }}</span>
          </span>
          @if (theme.preference() === option.value) {
            <app-icon name="lucideCheck" size="16" class="text-primary" />
          }
        </button>
      }
    </app-dropdown>
  `,
})
export class ThemeSelectorComponent {
  readonly theme = inject(ThemeService);

  protected readonly options = OPTIONS;

  protected readonly triggerIcon = computed(() => {
    const preference = this.theme.preference();
    if (preference === 'system') return 'lucideMonitor';
    return preference === 'dark' ? 'lucideMoon' : 'lucideSun';
  });

  protected readonly preferenceLabel = computed(() =>
    OPTIONS.find((o) => o.value === this.theme.preference())?.label ?? 'System',
  );

  protected select(preference: ThemePreference): void {
    this.theme.setPreference(preference);
  }
}
