import { Component, computed, effect, input, signal } from '@angular/core';
import { AppIconComponent } from '../icon/icon.component';

interface JsonEntry {
  key: string;
  value: unknown;
  isIndex: boolean;
}

const MAX_DEPTH = 30;

/**
 * Recursive node of the JSON tree. Collapsible objects and arrays,
 * colored primitives, keyboard-accessible toggles.
 */
@Component({
  selector: 'app-json-node',
  imports: [AppIconComponent],
  template: `
    @if (isPrimitive()) {
      <div class="whitespace-pre-wrap break-all">
        @if (key() !== null && !isRoot()) {
          <span class="select-none text-json-key">"{{ key() }}"</span><span class="text-json-punctuation">: </span>
        }
        <span [class]="primitiveClass()">{{ primitiveDisplay() }}</span>
      </div>
    } @else if (depth() >= MAX_DEPTH) {
      <div class="text-json-null">&lt;nested value truncated&gt;</div>
    } @else {
      <div>
        <div class="flex items-start">
          <button
            type="button"
            class="-ml-1 mr-0.5 mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-hover-bg hover:text-foreground"
            (click)="toggle()"
            [attr.aria-expanded]="expanded()"
            [attr.aria-label]="(expanded() ? 'Collapse' : 'Expand') + ' ' + (key() ?? 'value')"
          >
            <app-icon
              [name]="'lucideChevronRight'"
              size="12"
              [class.rotate-90]="expanded()"
              class="transition-transform duration-100"
            />
          </button>
          <div class="min-w-0">
            @if (key() !== null) {
              <span class="select-none text-json-key">
                @if (isArray() && isIndexKey()) {
                  <span class="text-json-key">{{ key() }}</span>
                } @else {
                  <span class="text-json-key">"{{ key() }}"</span>
                }
              </span>
              <span class="text-json-punctuation">: </span>
            }
            @if (expanded()) {
              <span class="text-json-punctuation">{{ isArray() ? '[' : '{' }}</span>
              @if (entries().length === 0) {
                <span class="text-json-punctuation">{{ isArray() ? ']' : '}' }}</span>
              }
            } @else {
              <span class="text-json-punctuation">
                {{ isArray() ? '[' : '{' }}
                <span class="text-json-null">{{ entries().length }} item{{ entries().length === 1 ? '' : 's' }}</span>
                {{ isArray() ? ']' : '}' }}
              </span>
            }
          </div>
        </div>

        @if (expanded() && entries().length > 0) {
          <div class="ml-4 border-l border-border/70 pl-3">
            @for (entry of entries(); track entry.key; let last = $last) {
              <div>
                <app-json-node
                  [value]="entry.value"
                  [key]="entry.isIndex ? entry.key : entry.key"
                  [isIndex]="entry.isIndex"
                  [depth]="depth() + 1"
                  [defaultExpanded]="depth() < 2"
                />
                @if (!last) {
                  <span class="text-json-punctuation">,</span>
                }
              </div>
            }
            <span class="text-json-punctuation">{{ isArray() ? ']' : '}' }}</span>
          </div>
        }
      </div>
    }
  `,
})
export class JsonNodeComponent {
  readonly value = input.required<unknown>();
  readonly key = input<string | null>(null);
  readonly isIndex = input(false);
  readonly depth = input(0);
  readonly isRoot = input(false);
  readonly defaultExpanded = input(true);

  protected readonly MAX_DEPTH = MAX_DEPTH;

  readonly expanded = signal(true);

  private initialized = false;

  constructor() {
    effect(() => {
      if (!this.initialized) {
        this.initialized = true;
        this.expanded.set(this.defaultExpanded());
      }
    });
  }

  readonly isArray = computed(() => Array.isArray(this.value()));
  readonly isObject = computed(
    () => this.value() !== null && typeof this.value() === 'object' && !Array.isArray(this.value()),
  );
  readonly isPrimitive = computed(() => !this.isArray() && !this.isObject());
  readonly isCollapsible = computed(() => !this.isPrimitive());

  readonly entries = computed<JsonEntry[]>(() => {
    const value = this.value();
    if (Array.isArray(value)) {
      return value.map((item, index) => ({ key: String(index), value: item, isIndex: true }));
    }
    if (this.isObject()) {
      return Object.entries(value as Record<string, unknown>).map(([k, v]) => ({
        key: k,
        value: v,
        isIndex: false,
      }));
    }
    return [];
  });

  protected primitiveDisplay(): string {
    const value = this.value();
    if (value === null) return 'null';
    if (typeof value === 'string') return `"${value}"`;
    return String(value);
  }

  protected primitiveClass(): string {
    const value = this.value();
    if (value === null) return 'text-json-null';
    if (typeof value === 'string') return 'text-json-string';
    if (typeof value === 'boolean') return 'text-json-boolean';
    return 'text-json-number';
  }

  protected isIndexKey(): boolean {
    return this.isIndex();
  }

  protected toggle(): void {
    this.expanded.update((value) => !value);
  }
}
