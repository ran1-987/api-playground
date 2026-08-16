import type { ApiCategory } from './api-category';
import type { ApiRequest } from './api-request';
import type { HttpMethod } from './http-method';

export type AuthType = 'none' | 'apiKey' | 'oauth' | 'other';
export type CorsSupport = 'yes' | 'no' | 'unknown';
export type ResponseType = 'json' | 'text' | 'xml' | 'image' | 'binary';
export type Pricing = 'free' | 'freemium' | 'paid';

export interface PublicApi {
  id: string;
  name: string;
  description: string;
  category: ApiCategory;

  baseUrl: string;

  auth: AuthType;
  apiKeyRequired: boolean;

  https: boolean;
  cors: CorsSupport;

  documentationUrl?: string;
  websiteUrl?: string;

  sampleRequests: ApiRequest[];

  tags: string[];

  rateLimit?: string;
  pricing?: Pricing;

  browserCompatible?: boolean;

  responseType?: ResponseType;

  notes?: string[];

  featured?: boolean;

  added?: string;

  /** Optional short label shown instead of derived "Try API". */
  tryLabel?: string;
}

export interface ApiEndpointSummary {
  method: HttpMethod;
  path: string;
  description?: string;
}

export interface SearchMatch {
  api: PublicApi;
  /** Query terms found in this API. */
  matches: string[];
}
