import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import { bucketLabels, defaultRange, fitPeriod, isCurrentBucket, pointCount } from './period';

const today = dayjs('2026-12-09');

describe('period helpers', () => {
  it('picks a default range for each period', () => {
    const fmt = (r: [dayjs.Dayjs, dayjs.Dayjs]) => r.map((d) => d.format('YYYY-MM-DD'));
    expect(fmt(defaultRange('day', today))).toEqual(['2026-11-10', '2026-12-09']);
    expect(fmt(defaultRange('month', today))).toEqual(['2026-01-01', '2026-12-09']);
    expect(fmt(defaultRange('year', today))).toEqual(['2022-01-01', '2026-12-09']);
  });

  it('moves to a bigger period when the range has too many points', () => {
    const from = dayjs('2020-01-01');
    expect(pointCount(from, today, 'day')).toBeGreaterThan(400);
    expect(fitPeriod(from, today, 'day')).toBe('week');
    expect(fitPeriod(dayjs('2026-12-01'), today, 'day')).toBe('day');
  });

  it('labels buckets and spots the one still in progress', () => {
    const months = [
      'Yan',
      'Fev',
      'Mar',
      'Apr',
      'May',
      'Iyn',
      'Iyl',
      'Avg',
      'Sen',
      'Okt',
      'Noy',
      'Dek',
    ];
    expect(bucketLabels('2026-12-01', 'month', months, true)).toEqual({
      short: 'Dek 26',
      long: 'Dek 2026',
    });
    expect(bucketLabels('2026-12-07', 'week', months, false).long).toBe('07.12 – 13.12.2026');
    expect(isCurrentBucket('2026-12-07', 'week', today)).toBe(true);
    expect(isCurrentBucket('2026-11-30', 'week', today)).toBe(false);
  });
});
