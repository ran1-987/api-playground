import { Component, computed, input, model } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-input',
  imports: [AppIconComponent],
  template: `
    @if (label()) {
      <label [for]="inputId()" class="mb-1.5 block text-sm font-medium text-foreground">
        {{ label() }}
      </label>
    }
    <div class="relative">
      @if (icon()) {
        <app-icon
          [name]="icon()!"
          size="16"
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
      }
      <input
        [id]="inputId()"
        [type]="type()"
        [value]="value()"
        (input)="onInput($event)"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [spellcheck]="false"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="error() ? inputId() + '-error' : hint() ? inputId() + '-hint' : null"
        [class.input-invalid]="!!error()"
        [class.pl-9]="!!icon()"
        class="input"
      />
    </div>
    @if (error()) {
      <p [id]="inputId() + '-error'" class="mt-1.5 flex items-center gap-1 text-xs text-error" role="alert">
        <app-icon name="lucideCircleAlert" size="12" />
        {{ error() }}
      </p>
    } @else if (hint()) {
      <p [id]="inputId() + '-hint'" class="mt-1.5 text-xs text-muted-foreground">{{ hint() }}</p>
    }
  `,
})
export class AppInputComponent {
  readonly label = input<string>('');
  readonly type = input<string>('text');
  readonly placeholder = input<string>('');
  readonly disabled = input(false);
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly icon = input<string>('');
  readonly value = model<string>('');

  protected readonly inputId = computed(() => `oae-input-${Math.random().toString(36).slice(2, 8)}`);

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
