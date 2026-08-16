import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import type { PublicApi } from '../../core/models/public-api';
import type { ApiRequest } from '../../core/models/api-request';
import type { HttpMethod } from '../../core/models/http-method';
import type { SendRequestConfig } from '../../core/models/api-response';
import { NotificationService } from '../../core/services/notification.service';
import { AppIconComponent } from '../../shared/ui/icon/icon.component';
import { AppSelectComponent, type SelectOption } from '../../shared/ui/select/select.component';
import { AppButtonComponent } from '../../shared/ui/button/button.component';
import { AppCardComponent } from '../../shared/ui/card/card.component';
import { AppIconButtonComponent } from '../../shared/ui/icon-button/icon-button.component';
import { AppBadgeComponent } from '../../shared/ui/badge/badge.component';

interface KeyValueRow {
  key: string;
  value: string;
}

/** Request composer: method, URL, params, headers and body. */
@Component({
  selector: 'app-request-builder',
  imports: [
    AppIconComponent,
    AppSelectComponent,
    AppButtonComponent,
    AppCardComponent,
    AppIconButtonComponent,
    AppBadgeComponent,
  ],
  template: `
    <app-card padding="lg">
      <div class="mb-4 flex items-center justify-between gap-2">
        <h2 class="flex items-center gap-2 text-sm font-semibold text-foreground">
          <app-icon name="lucideTerminal" size="16" class="text-primary" /> Request
        </h2>
        @if (samples().length > 0) {
          <app-select
            label=""
            [options]="sampleOptions()"
            [value]="sampleId()"
            (valueChange)="applySample($event)"
            class="w-52"
          />
        }
      </div>

      <div class="flex gap-2">
        <div class="w-28 shrink-0">
          <app-select
            label=""
            [options]="methodOptions()"
            [value]="method()"
            (valueChange)="setMethod($event)"
          />
        </div>
        <div class="min-w-0 flex-1">
          <input
            class="input font-mono text-sm"
            [class.!border-error]="!urlValid()"
            [attr.aria-label]="'Request URL'"
            placeholder="https://api.example.com/endpoint"
            [value]="url()"
            (input)="onUrlInput($event)"
          >
          @if (!urlValid()) {
            <p class="mt-1 text-xs text-error">Enter a valid absolute URL (http or https).</p>
          }
        </div>
      </div>

      <div class="mt-5">
        <div class="mb-1.5 flex items-center justify-between">
          <label class="text-sm font-medium text-foreground">Query parameters</label>
          <button appButton variant="ghost" size="sm" (click)="addParam()">
            <app-icon name="lucidePlus" size="14" /> Add
          </button>
        </div>
        @if (params().length === 0) {
          <p class="text-xs text-muted-foreground">No query parameters.</p>
        } @else {
          <div class="space-y-1.5">
            @for (row of params(); track $index) {
              <div class="flex items-center gap-1.5">
                <input class="input flex-1 font-mono text-sm" [value]="row.key" (input)="updateKey('params', $index, $event)" placeholder="key" aria-label="Parameter name" >
                <app-icon name="lucideChevronRight" size="13" class="shrink-0 text-muted-foreground" />
                <input class="input flex-1 font-mono text-sm" [value]="row.value" (input)="updateValue('params', $index, $event)" placeholder="value" aria-label="Parameter value" >
                <button appIconButton icon="lucideX" size="sm" ariaLabel="Remove parameter" appTooltip="Remove" (click)="removeRow('params', $index)" ></button>
              </div>
            }
          </div>
        }
      </div>

      <div class="mt-5">
        <div class="mb-1.5 flex items-center justify-between">
          <label class="text-sm font-medium text-foreground">Headers</label>
          <button appButton variant="ghost" size="sm" (click)="addHeader()">
            <app-icon name="lucidePlus" size="14" /> Add
          </button>
        </div>
        @if (headers().length === 0) {
          <p class="text-xs text-muted-foreground">No custom headers.</p>
        } @else {
          <div class="space-y-1.5">
            @for (row of headers(); track $index) {
              <div class="flex items-center gap-1.5">
                <input class="input flex-1 font-mono text-sm" [value]="row.key" (input)="updateKey('headers', $index, $event)" placeholder="Header" aria-label="Header name" >
                <app-icon name="lucideChevronRight" size="13" class="shrink-0 text-muted-foreground" />
                <input class="input flex-1 font-mono text-sm" [value]="row.value" (input)="updateValue('headers', $index, $event)" placeholder="Value" aria-label="Header value" >
                <button appIconButton icon="lucideX" size="sm" ariaLabel="Remove header" appTooltip="Remove" (click)="removeRow('headers', $index)" ></button>
              </div>
            }
          </div>
        }
      </div>

      <div class="mt-5">
        <div class="mb-1.5 flex items-center gap-2">
          <label class="text-sm font-medium text-foreground">Body</label>
          @if (bodyError()) {
            <span appBadge variant="error" icon="lucideCircleAlert">Invalid JSON</span>
          }
        </div>
        <textarea
          class="input min-h-32 w-full resize-y font-mono text-sm"
          placeholder='{ "key": "value" }'
          [value]="bodyText()"
          (input)="onBodyInput($event)"
          aria-label="Request body (JSON)"
        ></textarea>
      </div>

      <div class="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <button
          appButton
          variant="primary"
          size="lg"
          [loading]="sending()"
          [disabled]="!urlValid()"
          (click)="submit()"
          class="min-w-36"
        >
          <app-icon name="lucideSend" size="16" /> Send
        </button>
        <button appButton variant="outline" (click)="resetToBase()">
          <app-icon name="lucideRotateCcw" size="15" /> Reset
        </button>
      </div>
    </app-card>
  `,
})
export class RequestBuilderComponent {
  readonly api = input.required<PublicApi>();
  /** Sample request id to preload, e.g. from the details page. */
  readonly initialRequestId = input('');
  readonly sending = input(false);

  readonly send = output<SendRequestConfig>();

  private readonly notifications = inject(NotificationService);

  protected readonly method = signal<HttpMethod>('GET');
  protected readonly url = signal('');
  protected readonly params = signal<KeyValueRow[]>([]);
  protected readonly headers = signal<KeyValueRow[]>([]);
  protected readonly bodyText = signal('');
  protected readonly sampleId = signal('');
  protected readonly sampleError = signal<string | null>(null);

  protected readonly bodyError = computed(() => {
    const text = this.bodyText().trim();
    if (!text) return null;
    try {
      JSON.parse(text);
      return null;
    } catch {
      return 'Invalid JSON';
    }
  });

  protected readonly urlValid = computed(() => {
    const value = this.url().trim();
    if (!value) return false;
    return /^https?:\/\//i.test(value);
  });

  protected readonly methodOptions = computed<SelectOption[]>(() =>
    ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].map((m) => ({ value: m, label: m })),
  );

  protected readonly sampleOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Sample request…' },
    ...this.samples().map((s) => ({ value: s.id, label: s.name })),
  ]);

  protected readonly samples = computed<ApiRequest[]>(() => this.api().sampleRequests);

  constructor() {
    effect(() => {
      const api = this.api();
      if (!api) return;
      this.sampleId.set('');
      this.method.set('GET');
      this.url.set(api.baseUrl);
      this.params.set([]);
      this.headers.set([]);
      this.bodyText.set('');
      this.sampleError.set(null);
      this.applySample(this.initialRequestId(), { silent: true });
    });
  }

  protected setMethod(value: string): void {
    this.method.set(value as HttpMethod);
  }

  protected onUrlInput(event: Event): void {
    this.url.set((event.target as HTMLInputElement).value);
  }

  protected onBodyInput(event: Event): void {
    this.bodyText.set((event.target as HTMLTextAreaElement).value);
  }

  protected addParam(): void {
    this.params.update((rows) => [...rows, { key: '', value: '' }]);
  }

  protected addHeader(): void {
    this.headers.update((rows) => [...rows, { key: '', value: '' }]);
  }

  protected updateKey(list: 'params' | 'headers', index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const target = list === 'params' ? this.params : this.headers;
    target.update((rows) => rows.map((row, i) => (i === index ? { ...row, key: value } : row)));
  }

  protected updateValue(list: 'params' | 'headers', index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const target = list === 'params' ? this.params : this.headers;
    target.update((rows) => rows.map((row, i) => (i === index ? { ...row, value } : row)));
  }

  protected removeRow(list: 'params' | 'headers', index: number): void {
    const target = list === 'params' ? this.params : this.headers;
    target.update((rows) => rows.filter((_, i) => i !== index));
  }

  protected applySample(id: string, opts?: { silent?: boolean }): void {
    this.sampleId.set(id);
    const sample = this.samples().find((s) => s.id === id);
    if (!sample) return;

    this.method.set(sample.method);
    this.url.set(sample.url);
    this.params.set((sample.queryParams ?? []).map((p) => ({ key: p.name, value: p.value })));
    this.headers.set((sample.headers ?? []).map((h) => ({ key: h.name, value: h.value })));
    this.bodyText.set(sample.body !== undefined ? JSON.stringify(sample.body, null, 2) : '');

    if (!opts?.silent) {
      this.notifications.info(`Loaded sample request “${sample.name}”.`);
    }
  }

  protected resetToBase(): void {
    this.method.set('GET');
    this.url.set(this.api().baseUrl);
    this.params.set([]);
    this.headers.set([]);
    this.bodyText.set('');
    this.sampleId.set('');
  }

  protected submit(): void {
    const url = this.url().trim();
    if (!url) {
      this.notifications.error('Enter a URL before sending.', 'Missing URL');
      return;
    }

    const queryParams: Record<string, string> = {};
    for (const row of this.params()) {
      if (row.key.trim()) {
        queryParams[row.key.trim()] = row.value;
      }
    }

    const headers: Record<string, string> = {};
    for (const row of this.headers()) {
      if (row.key.trim()) {
        headers[row.key.trim()] = row.value;
      }
    }

    const body = this.buildBody();
    this.send.emit({ method: this.method(), url, headers, queryParams, body });
  }

  private buildBody(): unknown | undefined {
    const text = this.bodyText().trim();
    if (!text) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
}

