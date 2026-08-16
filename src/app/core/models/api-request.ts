import type { HttpMethod } from './http-method';

export interface ApiParameter {
  name: string;
  value: string;
  description?: string;
  required?: boolean;
}

export interface ApiRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  description?: string;
  queryParams?: ApiParameter[];
  headers?: ApiParameter[];
  body?: unknown;
  exampleResponse?: unknown;
}
