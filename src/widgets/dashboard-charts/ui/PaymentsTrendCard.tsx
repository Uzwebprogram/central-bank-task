import { useTranslation } from 'react-i18next';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePaymentTrend } from '@/entities/payment';
import { useChartColors } from '@/entities/theme';
import {
  bucketLabels,
  formatDate,
  formatMillions,
  formatNumber,
  type TrendParams,
} from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard, Legend } from './ChartCard';
import styles from './dashboard-charts.module.css';

const mln = (value: number) => formatNumber(Math.round(value / 1_000_000));

export function PaymentsTrendCard({
  className,
  params,
}: {
  className?: string;
  params: TrendParams;
}) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = usePaymentTrend(params);
  const months = t('reports.months', { returnObjects: true }) as string[];
  const multiYear = params.from.slice(0, 4) !== params.to.slice(0, 4);
  const data = (query.data ?? []).map((d) => {
    const labels = bucketLabels(d.date, params.period, months, multiYear);
    return { ...d, label: labels.short, title: labels.long };
  });

  return (
    <ChartCard
      className={className}
      title={t('dashboard.paymentsTrend')}
      hint={t('dashboard.trendRangeHint', {
        range: `${formatDate(params.from)} — ${formatDate(params.to)}`,
      })}
      extra={
        <Legend
          items={[
            { color: c.accent, label: t('dashboard.amount') },
            { color: c.neutral, label: t('dashboard.count') },
          ]}
        />
      }
      loading={query.isLoading}
      error={query.isError}
    >
      <div
        className={styles.plot}
        style={{ height: 260 }}
        role="img"
        aria-label={t('dashboard.paymentsTrend')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id="dash-amount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.accent} stopOpacity={c.dark ? 0.35 : 0.22} />
                <stop offset="100%" stopColor={c.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 4" />
            <XAxis
              dataKey="label"
              tick={{ fill: c.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: c.grid }}
              minTickGap={18}
            />
            <YAxis
              yAxisId="amount"
              tick={{ fill: c.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={mln}
              width={52}
            />
            <YAxis yAxisId="count" orientation="right" hide allowDecimals={false} />
            <Tooltip
              cursor={{ stroke: c.axis, strokeDasharray: '4 4' }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !row) return null;
                return (
                  <TooltipBox
                    title={row.title}
                    rows={[
                      {
                        color: c.accent,
                        label: t('dashboard.amount'),
                        value: formatMillions(row.amount),
                      },
                      {
                        color: c.neutral,
                        label: t('dashboard.count'),
                        value: formatNumber(row.count),
                      },
                    ]}
                  />
                );
              }}
            />
            <Area
              yAxisId="amount"
              dataKey="amount"
              type="monotone"
              stroke={c.accent}
              strokeWidth={2.5}
              fill="url(#dash-amount)"
              animationDuration={700}
            />
            <Line
              yAxisId="count"
              dataKey="count"
              type="monotone"
              stroke={c.neutral}
              strokeWidth={2}
              dot={false}
              animationDuration={700}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
