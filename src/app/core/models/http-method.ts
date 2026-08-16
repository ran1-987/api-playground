export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export const HTTP_METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export const METHOD_COLORS: Readonly<Record<HttpMethod, string>> = {
  GET: '#16a34a',
  POST: '#d97706',
  PUT: '#2563eb',
  PATCH: '#9333ea',
  DELETE: '#dc2626',
};
