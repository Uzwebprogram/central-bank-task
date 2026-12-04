import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getPage } from '@/shared/api';
import type { AuditEntry } from '../model/types';

export function useAuditLog(params: { page: number; limit: number }) {
  return useQuery({
    queryKey: ['audit', params],
    queryFn: () => getPage<AuditEntry>('/audit-logs', params),
    placeholderData: keepPreviousData,
  });
}
