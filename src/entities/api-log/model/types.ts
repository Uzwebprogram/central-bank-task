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
  /** what was sent, secrets replaced with "[hidden]"; null for GET */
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
  /** last 24 hours, one point per hour, oldest first */
  hourly: { hour: string; total: number; errors: number; avgMs: number }[];
  /** busiest endpoints, with ids replaced by ":id" */
  topPaths: { method: ApiLogMethod; path: string; count: number }[];
}
