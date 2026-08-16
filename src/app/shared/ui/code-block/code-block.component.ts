import { Component, computed, input, signal } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';
import { AppButtonComponent } from '../button/button.component';
import { escapeHtml, highlightJson } from '../../../core/utils/json-formatter';
import { copyToClipboard } from '../../../core/utils/clipboard';

export type CodeLanguage = 'json' | 'xml' | 'text';

/** Code display block with a header bar and copy action. */
@Component({
  selector: 'app-code-block',
  imports: [AppIconComponent, AppButtonComponent],
  template: `
    <div class="overflow-hidden rounded-lg border border-border bg-code-bg">
      <div class="flex items-center justify-between gap-2 border-b border-border bg-surface-muted px-3 py-1.5">
        <span class="flex min-w-0 items-center gap-1.5 truncate text-xs font-medium text-muted-foreground">
          <app-icon [name]="titleIcon()" size="13" />
          <span class="truncate">{{ title() || languageLabel() }}</span>
        </span>
        @if (copyable()) {
          <button appButton variant="ghost" size="sm" class="!h-6 !px-2 text-xs" (click)="copy()">
            <app-icon [name]="copied() ? 'lucideCheck' : 'lucideCopy'" size="13" [class.text-success]="copied()" />
            {{ copied() ? 'Copied' : 'Copy' }}
          </button>
        }
      </div>
      <pre class="scrollbar-thin overflow-x-auto p-3.5 text-[13px] leading-relaxed" [style.max-height]="maxHeight()">
        <code [innerHTML]="highlighted()"></code>
      </pre>
    </div>
  `,
})
export class AppCodeBlockComponent {
  readonly code = input.required<string>();
  readonly language = input<CodeLanguage>('text');
  readonly title = input('');
  readonly copyable = input(true);
  readonly maxHeight = input<string>('none');

  protected readonly copied = signal(false);
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  readonly highlighted = computed(() => {
    if (this.language() === 'json') {
      return highlightJson(this.code());
    }
    return escapeHtml(this.code());
  });

  readonly titleIcon = computed(() =>
    this.language() === 'json' ? 'lucideBraces' : this.language() === 'xml' ? 'lucideCode2' : 'lucideFileText',
  );

  protected languageLabel(): string {
    return this.language().toUpperCase();
  }

  protected async copy(): Promise<void> {
    const ok = await copyToClipboard(this.code());
    if (ok) {
      this.copied.set(true);
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copied.set(false), 1800);
    }
  }
}
