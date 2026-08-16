import { Component, input } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';
import { AppCardComponent } from '../card/card.component';

/** Dashboard metric tile. */
@Component({
  selector: 'app-stat-card',
  imports: [AppIconComponent, AppCardComponent],
  template: `
    <app-card>
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="truncate text-sm text-muted-foreground">{{ label() }}</p>
          <p class="mt-1 text-2xl font-bold tracking-tight text-foreground">{{ value() }}</p>
          @if (sub()) {
            <p class="mt-1 text-xs text-muted-foreground">{{ sub() }}</p>
          }
        </div>
        <div
          [class]="iconClass()"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        >
          <app-icon [name]="icon()" size="20" strokeWidth="1.9" />
        </div>
      </div>
    </app-card>
  `,
})
export class AppStatCardComponent {
  readonly label = input('Label');
  readonly value = input('0');
  readonly sub = input('');
  readonly icon = input('lucideBox');
  readonly iconClass = input('bg-primary/10 text-primary');
}
