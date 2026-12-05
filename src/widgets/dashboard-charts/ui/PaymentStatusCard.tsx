import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PAYMENT_STATUSES, usePaymentSummary } from '@/entities/payment';
import { useChartColors } from '@/entities/theme';
import { formatMillions, formatNumber, percent } from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard } from './ChartCard';
import styles from './dashboard-charts.module.css';

/** Donut: how many payments are successful, pending or cancelled. */
export function PaymentStatusCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = usePaymentSummary({});
  const summary = query.data;
  const colors = { SUCCESS: c.ok, PENDING: c.warn, CANCELLED: c.danger };
  const slices = PAYMENT_STATUSES.map((status) => ({
    status,
    name: t(`payments.statuses.${status}`),
    count: summary?.byStatus[status].count ?? 0,
    amount: summary?.byStatus[status].amount ?? 0,
  }));
  const total = summary?.total.count ?? 0;

  return (
    <ChartCard
      className={className}
      title={t('dashboard.paymentStatus')}
      hint={t('dashboard.paymentStatusHint')}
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
            >
              {slices.map((s) => (
                <Cell key={s.status} fill={colors[s.status]} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof slices)[number] | undefined;
                if (!active || !row) return null;
                return (
                  <TooltipBox
                    title={row.name}
                    rows={[
                      {
                        color: colors[row.status],
                        label: t('dashboard.count'),
                        value: formatNumber(row.count),
                      },
                      {
                        color: colors[row.status],
                        label: t('dashboard.amount'),
                        value: formatMillions(row.amount),
                      },
                    ]}
                  />
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.donutCentre}>
          <span>{t('dashboard.totalPayments')}</span>
          <b className="num">{formatNumber(total)}</b>
        </div>
      </div>
      <ul className={styles.breakdown}>
        {slices.map((s) => (
          <li key={s.status}>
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
