import { Skeleton } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ReportSummary } from '@/entities/report';
import { currentLanguage } from '@/shared/i18n';
import { formatMillions, formatNumber } from '@/shared/lib';
import { Card } from '@/shared/ui';
import styles from './monthly-chart.module.css';

interface MonthlyChartProps {
  summary?: ReportSummary;
  loading?: boolean;
  currentMonth?: number;
}

export function MonthlyChart({ summary, loading, currentMonth }: MonthlyChartProps) {
  const { t } = useTranslation();
  const months = t('reports.months', { returnObjects: true }) as string[];
  const values = Array.from(
    { length: 12 },
    (_, i) => summary?.months.find((m) => m.month === i + 1)?.total ?? 0,
  );
  const max = Math.max(1, ...values);
  const fmt = new Intl.NumberFormat(currentLanguage() === 'en' ? 'en-US' : 'ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const yoy = summary?.yearOverYear;

  return (
    <Card style={{ padding: '22px 24px' }}>
      <div className={styles.head}>
        <div>
          <div className={styles.title}>{t('reports.chartTitle')}</div>
          {summary && (
            <div className={styles.sub}>
              {t('reports.ytd', { amount: formatMillions(summary.yearToDate) })}
              {yoy != null &&
                ` · ${t('reports.yoy', { value: `${yoy > 0 ? '+' : ''}${fmt.format(yoy)}%` })}`}
            </div>
          )}
        </div>
        <div className={styles.legend}>
          <span>
            <i className={styles.swatch} />
            {t('reports.completed')}
          </span>
          <span>
            <i className={styles.swatch} style={{ opacity: 0.35 }} />
            {t('reports.current')}
          </span>
        </div>
      </div>
      {loading ? (
        <Skeleton.Node active style={{ width: '100%', height: 250 }}>
          <span />
        </Skeleton.Node>
      ) : (
        <div className={styles.scroll}>
          <div className={styles.bars} role="img" aria-label={t('reports.chartTitle')}>
            {values.map((value, i) => (
              <div key={i} className={styles.col} title={`${months[i]}: ${formatMillions(value)}`}>
                {value > 0 && (
                  <span className={styles.value}>
                    {formatNumber(Math.round(value / 1_000_000))}
                  </span>
                )}
                <div
                  className={styles.bar}
                  style={{
                    height: `${Math.round((value / max) * 180)}px`,
                    opacity: currentMonth === i + 1 ? 0.35 : 1,
                  }}
                />
              </div>
            ))}
          </div>
          <div className={styles.labels}>
            {months.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
