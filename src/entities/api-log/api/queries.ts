import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getPage } from '@/shared/api';
import type { ApiLogEntry, ApiLogFilters } from '../model/types';

export function useApiLogs({ writesOnly, ...rest }: ApiLogFilters) {
  const params = { ...rest, writesOnly: writesOnly ? 'true' : undefined };
  return useQuery({
    queryKey: ['api-logs', params],
    queryFn: () => getPage<ApiLogEntry>('/api-logs', params),
    placeholderData: keepPreviousData,
  });
}
