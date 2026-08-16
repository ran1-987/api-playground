import { Component, computed, input, model } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

export interface TabItem {
  id: string;
  label: string;
  icon?: string;
}

/** Accessible tab list; panels are rendered by the parent. */
@Component({
  selector: 'app-tabs',
  imports: [AppIconComponent],
  template: `
    <div
      role="tablist"
      class="flex items-center gap-1 overflow-x-auto border-b border-border scrollbar-none"
      (keydown)="onKeydown($event)"
    >
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          [id]="tabId(tab.id)"
          [attr.aria-selected]="activeId() === tab.id"
          [attr.aria-controls]="tabPanelId(tab.id)"
          [class.text-primary]="activeId() === tab.id"
          [class.border-primary]="activeId() === tab.id"
          [class.border-transparent]="activeId() !== tab.id"
          [class.text-muted-foreground]="activeId() !== tab.id"
          [class.hover:text-foreground]="activeId() !== tab.id"
          class="-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors"
          (click)="activeId.set(tab.id)"
        >
          @if (tab.icon) {
            <app-icon [name]="tab.icon" size="15" />
          }
          {{ tab.label }}
        </button>
      }
    </div>
  `,
})
export class AppTabsComponent {
  readonly tabs = input<TabItem[]>([]);
  readonly activeId = model<string>('');

  protected tabId(id: string): string {
    return `oae-tab-${id}`;
  }

  protected tabPanelId(id: string): string {
    return `oae-tabpanel-${id}`;
  }

  protected onKeydown(event: KeyboardEvent): void {
    const ids = this.tabs().map((t) => t.id);
    const current = this.activeId();
    let index = ids.indexOf(current);
    if (index === -1) return;

    if (event.key === 'ArrowRight') index = (index + 1) % ids.length;
    else if (event.key === 'ArrowLeft') index = (index - 1 + ids.length) % ids.length;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = ids.length - 1;
    else return;

    event.preventDefault();
    this.activeId.set(ids[index]);
    const el = this.document.querySelector<HTMLElement>(`#${this.tabId(ids[index])}`);
    el?.focus();
  }

  private get document(): Document {
    return document;
  }
}
