import type { ApiSuccess, PaginationMeta } from '../contracts';
import { CSRF_HEADER } from '../contracts';
import axios, { AxiosError } from 'axios';
import { env } from '../config';
import { currentLanguage } from '../i18n';
import { ApiError } from './api-error';

/**
 * The browser never sees access or refresh tokens: the session lives in an
 * httpOnly cookie handled by the backend. We only attach the CSRF token to
 * state-changing requests.
 */
let csrfToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

export function onUnauthorized(handler: () => void): void {
  unauthorizedHandler = handler;
}

export const http = axios.create({
  baseURL: env.apiBase,
  withCredentials: true,
  timeout: 15_000,
  headers: { Accept: 'application/json' },
});

http.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', currentLanguage());
  const method = (config.method ?? 'get').toUpperCase();
  if (csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    config.headers.set(CSRF_HEADER, csrfToken);
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const apiError = ApiError.fromResponse(status, error.response?.data);
    // a 401 from the session probe or the login form is an answer, not an expired session
    const url = error.config?.url ?? '';
    const isSessionProbe = url.endsWith('/auth/session') || url.endsWith('/auth/login');
    if (status === 401 && !isSessionProbe) unauthorizedHandler?.();
    return Promise.reject(apiError);
  },
);

export async function getData<T>(url: string, params?: object): Promise<T> {
  const { data } = await http.get<ApiSuccess<T>>(url, { params });
  return data.data;
}

export async function getPage<T>(url: string, params?: object): Promise<{ items: T[]; meta: PaginationMeta }> {
  const { data } = await http.get<ApiSuccess<T[]>>(url, { params });
  return {
    items: data.data,
    meta: data.meta ?? { page: 1, limit: data.data.length, total: data.data.length, totalPages: 1 },
  };
}

export async function send<T>(
  method: 'post' | 'put' | 'patch' | 'delete',
  url: string,
  body?: unknown,
): Promise<{ data: T; message?: string }> {
  const { data } = await http.request<ApiSuccess<T>>({ method, url, data: body });
  return { data: data.data, message: data.message };
}
