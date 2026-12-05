import dayjs from 'dayjs';
import { currentLanguage, i18n } from '../i18n';

const LOCALE = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' } as const;

function numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  return new Intl.NumberFormat(LOCALE[currentLanguage()], options);
}

export function formatNumber(value: number): string {
  return numberFormat({ maximumFractionDigits: 0 }).format(value);
}

/** 12450000 → "12 450 000 so'm" */
export function formatMoney(amount: number): string {
  return `${formatNumber(amount)} ${i18n.t('common.sum')}`;
}

/** 2873400000 → "2 873,4 mln" */
export function formatMillions(amount: number): string {
  const value = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
    amount / 1_000_000,
  );
  return `${value} ${i18n.t('common.mln')}`;
}

export function percent(part: number, total: number): string {
  if (!total) return '0%';
  return `${numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format((part / total) * 100)}%`;
}

export function formatDate(value: string | Date): string {
  return dayjs(value).format('DD.MM.YYYY');
}

export function formatDateTime(value: string | Date): string {
  return dayjs(value).format('DD.MM.YYYY, HH:mm');
}

/** "Bugun, 09:14" / "Kecha, 18:03" / "02.12.2026" */
export function formatRelative(value: string | Date | null | undefined, now = dayjs()): string {
  if (!value) return '—';
  const date = dayjs(value);
  const time = date.format('HH:mm');
  if (date.isSame(now, 'day')) return i18n.t('common.today', { time });
  if (date.isSame(now.subtract(1, 'day'), 'day')) return i18n.t('common.yesterday', { time });
  return date.format('DD.MM.YYYY');
}
