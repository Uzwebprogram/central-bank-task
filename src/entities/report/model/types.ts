export type ReportType = 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
export const REPORT_TYPES: ReportType[] = ['MONTHLY', 'QUARTERLY', 'YEARLY'];

export interface Report {
  id: string;
  title: string;
  type: ReportType;
  periodFrom: string;
  periodTo: string;
  total: number;
  unit: 'UZS' | 'COUNT';
  createdAt: string;
}

export interface ReportListParams {
  page: number;
  limit: number;
  type?: ReportType;
  year?: number;
  from?: string;
  to?: string;
}

export interface MonthlyRevenue {
  month: number;
  total: number;
}

export interface ReportSummary {
  year: number;
  months: MonthlyRevenue[];
  yearToDate: number;
  yearOverYear: number | null;
  availableYears: number[];
}
