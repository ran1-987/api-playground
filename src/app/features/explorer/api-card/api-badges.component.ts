import { Component, input } from '@angular/core';
import { AppBadgeComponent, type BadgeVariant } from '../../../shared/ui/badge/badge.component';
import type { PublicApi } from '../../../core/models/public-api';

const AUTH_ICON: Record<string, string> = {
  none: 'lucideShieldCheck',
  apiKey: 'lucideKey',
  oauth: 'lucideLockKeyhole',
  other: 'lucideLock',
};

const AUTH_LABEL: Record<string, string> = {
  none: 'No Auth',
  apiKey: 'API Key',
  oauth: 'OAuth',
  other: 'Auth',
};

const CORS_LABEL: Record<string, string> = {
  yes: 'CORS',
  no: 'No CORS',
  unknown: 'CORS ?',
};

/** Compact status badges for an API entry. */
@Component({
  selector: 'api-badges',
  imports: [AppBadgeComponent],
  template: `
    <span appBadge [variant]="authVariant()" [icon]="AUTH_ICON[api().auth]">
      {{ AUTH_LABEL[api().auth] }}
    </span>
    @if (api().https) {
      <span appBadge variant="success" icon="lucideLock">HTTPS</span>
    }
    <span appBadge [variant]="corsVariant()" icon="lucideGlobe">
      {{ CORS_LABEL[api().cors] }}
    </span>
    @if (compact()) {
      <span appBadge variant="muted" icon="lucideZap">{{ responseLabel() }}</span>
    }
  `,
})
export class ApiBadgesComponent {
  readonly api = input.required<PublicApi>();
  readonly compact = input(false);

  protected readonly AUTH_ICON = AUTH_ICON;
  protected readonly AUTH_LABEL = AUTH_LABEL;
  protected readonly CORS_LABEL = CORS_LABEL;

  protected readonly responseLabel = (): string =>
    (this.api().responseType ?? 'json').toUpperCase();

  protected readonly authVariant = (): BadgeVariant =>
    this.api().auth === 'none' ? 'success' : this.api().auth === 'apiKey' ? 'warning' : 'info';

  protected readonly corsVariant = (): BadgeVariant =>
    this.api().cors === 'yes' ? 'primary' : this.api().cors === 'no' ? 'error' : 'muted';
}
