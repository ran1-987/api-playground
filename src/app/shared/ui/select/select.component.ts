import { Component, computed, input, model } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

export interface SelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/** Styled native <select> — accessible and lightweight. */
@Component({
  selector: 'app-select',
  imports: [AppIconComponent],
  template: `
    @if (label()) {
      <label [for]="selectId()" class="mb-1.5 block text-sm font-medium text-foreground">{{ label() }}</label>
    }
    <div class="relative">
      <select
        [id]="selectId()"
        [value]="value()"
        (change)="onChange($event)"
        [disabled]="disabled()"
        class="input appearance-none pr-9"
      >
        @for (option of options(); track option.value) {
          <option [value]="option.value" [disabled]="option.disabled">
            {{ option.label }}
          </option>
        }
      </select>
      <app-icon
        name="lucideChevronDown"
        size="16"
        class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  `,
})
export class AppSelectComponent {
  readonly label = input<string>('');
  readonly options = input<SelectOption[]>([]);
  readonly disabled = input(false);
  readonly value = model<string>('');

  protected readonly selectId = computed(() => `oae-select-${Math.random().toString(36).slice(2, 8)}`);

  protected onChange(event: Event): void {
    this.value.set((event.target as HTMLSelectElement).value);
  }
}
