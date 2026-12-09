import type { Dayjs } from 'dayjs';
import { useMemo, useState } from 'react';
import {
  defaultRange,
  fitPeriod,
  MAX_POINTS,
  pointCount,
  type TrendParams,
  type TrendPeriod,
} from '@/shared/lib';

export type DateRange = [Dayjs, Dayjs];

export function usePeriodFilter(initial: TrendPeriod = 'day') {
  const [period, setPeriodState] = useState<TrendPeriod>(initial);
  const [picked, setPicked] = useState<DateRange | null>(null);
  const range = picked ?? defaultRange(period);

  const setPeriod = (next: TrendPeriod) => {
    setPeriodState(next);
    if (picked && pointCount(picked[0], picked[1], next) > MAX_POINTS) setPicked(null);
  };

  const setRange = (next: DateRange | null) => {
    setPicked(next);
    if (next) setPeriodState((p) => fitPeriod(next[0], next[1], p));
  };

  const from = range[0].format('YYYY-MM-DD');
  const to = range[1].format('YYYY-MM-DD');
  const params: TrendParams = useMemo(() => ({ period, from, to }), [period, from, to]);

  return { period, range, isCustom: picked !== null, params, setPeriod, setRange };
}

export type PeriodFilterState = ReturnType<typeof usePeriodFilter>;
