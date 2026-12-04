import dayjs from 'dayjs';
import { formatMillions, formatMoney, formatRelative } from './format';

const normalize = (s: string) => s.replace(/\s/g, ' ');

describe('format helpers', () => {
  it('formats money in sum', () => {
    expect(normalize(formatMoney(12_450_000))).toBe("12 450 000 so'm");
  });

  it('formats millions with one decimal', () => {
    expect(normalize(formatMillions(2_873_400_000))).toBe('2 873,4 mln');
  });

  it('formats relative dates', () => {
    const now = dayjs('2026-12-04T15:00:00');
    expect(formatRelative('2026-12-04T09:14:00', now)).toBe('Bugun, 09:14');
    expect(formatRelative('2026-12-03T18:03:00', now)).toBe('Kecha, 18:03');
    expect(formatRelative('2026-12-01T10:00:00', now)).toBe('01.12.2026');
    expect(formatRelative(null, now)).toBe('—');
  });
});
