import dayjs, { type Dayjs } from 'dayjs';

export type TrendPeriod = 'day' | 'week' | 'month' | 'year';
export const TREND_PERIODS: TrendPeriod[] = ['day', 'week', 'month', 'year'];

export interface TrendPoint {
  date: string;
  count: number;
  success: number;
  amount: number;
}

export interface TrendParams {
  period: TrendPeriod;
  from: string;
  to: string;
}

export const MAX_POINTS = 400;
const PER_POINT: Record<TrendPeriod, number> = { day: 1, week: 7, month: 28, year: 365 };

export function defaultRange(period: TrendPeriod, today: Dayjs = dayjs()): [Dayjs, Dayjs] {
  const end = today.startOf('day');
  switch (period) {
    case 'day':
      return [end.subtract(29, 'day'), end];
    case 'week':
      return [end.subtract(77, 'day'), end];
    case 'month':
      return [end.subtract(11, 'month').startOf('month'), end];
    case 'year':
      return [end.subtract(4, 'year').startOf('year'), end];
  }
}

export function pointCount(from: Dayjs, to: Dayjs, period: TrendPeriod): number {
  return Math.ceil((to.diff(from, 'day') + 1) / PER_POINT[period]);
}

export function fitPeriod(from: Dayjs, to: Dayjs, wanted: TrendPeriod): TrendPeriod {
  const start = TREND_PERIODS.indexOf(wanted);
  return TREND_PERIODS.slice(start).find((p) => pointCount(from, to, p) <= MAX_POINTS) ?? 'year';
}

export function isCurrentBucket(date: string, period: TrendPeriod, today: Dayjs = dayjs()) {
  const start = dayjs(date);
  const end = period === 'week' ? start.add(6, 'day') : start.endOf(period);
  return !today.isBefore(start, 'day') && !today.isAfter(end, 'day');
}

export function bucketLabels(
  date: string,
  period: TrendPeriod,
  months: string[],
  multiYear: boolean,
) {
  const d = dayjs(date);
  switch (period) {
    case 'day':
      return { short: d.format('DD.MM'), long: d.format('DD.MM.YYYY') };
    case 'week':
      return {
        short: d.format('DD.MM'),
        long: `${d.format('DD.MM')} – ${d.add(6, 'day').format('DD.MM.YYYY')}`,
      };
    case 'month': {
      const name = months[d.month()] ?? d.format('MM');
      return { short: multiYear ? `${name} ${d.format('YY')}` : name, long: `${name} ${d.year()}` };
    }
    case 'year':
      return { short: d.format('YYYY'), long: d.format('YYYY') };
  }
}
