export type ApiLogMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
export type ApiLogStatus = '2xx' | '4xx' | '5xx';

export interface ApiLogEntry {
  id: string;
  user: { id: string; name: string; email: string } | null;
  method: ApiLogMethod;
  path: string;
  statusCode: number;
  durationMs: number;
  ip: string | null;
  userAgent: string | null;
  requestId: string | null;
  query: Record<string, unknown>;
  body: unknown;
  createdAt: string;
}

export interface ApiLogFilters {
  page: number;
  limit: number;
  method?: ApiLogMethod;
  writesOnly?: boolean;
  status?: ApiLogStatus;
  search?: string;
  from?: string;
  to?: string;
}

export interface ApiLogStats {
  hourly: { hour: string; total: number; errors: number; avgMs: number }[];
  topPaths: { method: ApiLogMethod; path: string; count: number }[];
}
