export type PaymentStatus = 'SUCCESS' | 'PENDING' | 'CANCELLED';
export type PaymentMethod = 'CARD' | 'TRANSFER' | 'CASH';

export const PAYMENT_STATUSES: PaymentStatus[] = ['SUCCESS', 'PENDING', 'CANCELLED'];
export const PAYMENT_METHODS: PaymentMethod[] = ['CARD', 'TRANSFER', 'CASH'];

export interface Payment {
  id: string;
  reference: string;
  payerName: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
}

export interface PaymentListParams {
  page: number;
  limit: number;
  status?: PaymentStatus;
  method?: PaymentMethod;
  search?: string;
  from?: string;
  to?: string;
}

export interface PaymentSummaryBucket {
  count: number;
  amount: number;
}

export interface PaymentSummary {
  total: PaymentSummaryBucket;
  byStatus: Record<PaymentStatus, PaymentSummaryBucket>;
}

/** one calendar day of the dashboard chart; amount counts successful payments only */
export interface DailyPayments {
  date: string;
  count: number;
  success: number;
  amount: number;
}
