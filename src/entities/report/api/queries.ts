import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getData, getPage } from '@/shared/api';
import type { Report, ReportListParams, ReportSummary } from '../model/types';

export const reportKeys = {
  all: ['reports'] as const,
  list: (params: ReportListParams) => [...reportKeys.all, 'list', params] as const,
  summary: (year: number) => [...reportKeys.all, 'summary', year] as const,
};

export function useReports(params: ReportListParams) {
  return useQuery({
    queryKey: reportKeys.list(params),
    queryFn: () => getPage<Report>('/reports', params),
    placeholderData: keepPreviousData,
  });
}

export function useReportSummary(year: number) {
  return useQuery({
    queryKey: reportKeys.summary(year),
    queryFn: () => getData<ReportSummary>('/reports/summary', { year }),
    placeholderData: keepPreviousData,
  });
}
