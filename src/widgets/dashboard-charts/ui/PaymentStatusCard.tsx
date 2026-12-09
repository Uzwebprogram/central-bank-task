import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { PAYMENT_STATUSES, usePaymentSummary } from '@/entities/payment';
import { useChartColors } from '@/entities/theme';
import { formatDate, formatMillions, formatNumber, percent, type TrendParams } from '@/shared/lib';
import { ChartCard } from './ChartCard';
import styles from './dashboard-charts.module.css';

export function PaymentStatusCard({
  className,
  params,
}: {
  className?: string;
  params: TrendParams;
}) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = usePaymentSummary({ from: params.from, to: params.to });
  const summary = query.data;
  const colors = { SUCCESS: c.ok, PENDING: c.warn, CANCELLED: c.danger };
  const slices = PAYMENT_STATUSES.map((status) => ({
    status,
    name: t(`payments.statuses.${status}`),
    count: summary?.byStatus[status].count ?? 0,
    amount: summary?.byStatus[status].amount ?? 0,
  }));
  const total = summary?.total.count ?? 0;
  const [active, setActive] = useState<number | null>(null);
  const hovered = active === null ? undefined : slices[active];

  return (
    <ChartCard
      className={className}
      title={t('dashboard.paymentStatus')}
      hint={t('dashboard.statusRangeHint', {
        range: `${formatDate(params.from)} — ${formatDate(params.to)}`,
      })}
      loading={query.isLoading}
      error={query.isError}
      empty={summary && total === 0}
      height={300}
    >
      <div
        className={`${styles.plot} ${styles.donut}`}
        style={{ height: 180 }}
        role="img"
        aria-label={t('dashboard.paymentStatus')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="count"
              nameKey="name"
              innerRadius="68%"
              outerRadius="96%"
              paddingAngle={2}
              cornerRadius={6}
              stroke={c.surface}
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
              animationDuration={800}
              onMouseEnter={(_, index) => setActive(index)}
              onMouseLeave={() => setActive(null)}
            >
              {slices.map((s, i) => (
                <Cell
                  key={s.status}
                  fill={colors[s.status]}
                  opacity={active === null || active === i ? 1 : 0.35}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.donutCentre} aria-live="polite">
          {hovered ? (
            <>
              <span style={{ color: colors[hovered.status], fontWeight: 600 }}>{hovered.name}</span>
              <b className="num">{formatNumber(hovered.count)}</b>
              <small className="num">{formatMillions(hovered.amount)}</small>
            </>
          ) : (
            <>
              <span>{t('dashboard.totalPayments')}</span>
              <b className="num">{formatNumber(total)}</b>
            </>
          )}
        </div>
      </div>
      <ul className={styles.breakdown}>
        {slices.map((s, i) => (
          <li key={s.status} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
            <i style={{ background: colors[s.status] }} />
            <span>{s.name}</span>
            <b className="num">{formatNumber(s.count)}</b>
            <small className="num">{percent(s.count, total)}</small>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
