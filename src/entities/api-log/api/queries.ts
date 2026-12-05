import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getData, getPage } from '@/shared/api';
import type { ApiLogEntry, ApiLogFilters, ApiLogStats } from '../model/types';

export function useApiLogs({ writesOnly, ...rest }: ApiLogFilters) {
  const params = { ...rest, writesOnly: writesOnly ? 'true' : undefined };
  return useQuery({
    queryKey: ['api-logs', params],
    queryFn: () => getPage<ApiLogEntry>('/api-logs', params),
    placeholderData: keepPreviousData,
  });
}

export function useApiLogStats() {
  return useQuery({
    queryKey: ['api-logs', 'stats'],
    queryFn: () => getData<ApiLogStats>('/api-logs/stats'),
    // traffic keeps changing, so refresh while the dashboard is open
    refetchInterval: 60_000,
  });
}
