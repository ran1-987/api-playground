import { Component, computed, input } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';
import { JsonNodeComponent } from './json-node.component';

const MAX_DEPTH = 30;

/** Collapsible, syntax-colored JSON tree. Adapts to the active theme. */
@Component({
  selector: 'app-json-viewer',
  imports: [JsonNodeComponent],
  template: `
    <div class="scrollbar-thin overflow-x-auto rounded-lg border border-border bg-code-bg p-3 font-mono text-[13px] leading-relaxed">
      <app-json-node [value]="value()" [depth]="0" [isRoot]="true" [defaultExpanded]="true" />
    </div>
  `,
})
export class AppJsonViewerComponent {
  readonly value = input<unknown>(null);

  protected readonly MAX_DEPTH = MAX_DEPTH;
}
