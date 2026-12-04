import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getData, getPage } from '@/shared/api';
import type { Payment, PaymentListParams, PaymentSummary } from '../model/types';

type SummaryParams = Pick<PaymentListParams, 'method' | 'search' | 'from' | 'to'>;

export const paymentKeys = {
  all: ['payments'] as const,
  list: (params: PaymentListParams) => [...paymentKeys.all, 'list', params] as const,
  summary: (params: SummaryParams) => [...paymentKeys.all, 'summary', params] as const,
};

export function usePayments(params: PaymentListParams) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: () => getPage<Payment>('/payments', params),
    placeholderData: keepPreviousData,
  });
}

export function usePaymentSummary(params: SummaryParams) {
  return useQuery({
    queryKey: paymentKeys.summary(params),
    queryFn: () => getData<PaymentSummary>('/payments/summary', params),
    placeholderData: keepPreviousData,
  });
}
