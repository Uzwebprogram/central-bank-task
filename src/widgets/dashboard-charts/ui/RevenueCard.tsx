import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRevenue } from '@/entities/report';
import { useChartColors } from '@/entities/theme';
import {
  bucketLabels,
  formatDate,
  formatMillions,
  formatNumber,
  isCurrentBucket,
  type TrendParams,
} from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard, Legend } from './ChartCard';
import styles from './dashboard-charts.module.css';

const mln = (value: number) => formatNumber(Math.round(value / 1_000_000));

export function RevenueCard({ className, params }: { className?: string; params: TrendParams }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = useRevenue(params);
  const months = t('reports.months', { returnObjects: true }) as string[];
  const multiYear = params.from.slice(0, 4) !== params.to.slice(0, 4);
  const data = (query.data ?? []).map((p) => {
    const labels = bucketLabels(p.date, params.period, months, multiYear);
    return {
      key: p.date,
      name: labels.short,
      title: labels.long,
      total: p.amount,
      running: isCurrentBucket(p.date, params.period),
    };
  });

  return (
    <ChartCard
      className={className}
      title={t('dashboard.revenueTitle')}
      hint={t('dashboard.revenueRangeHint', {
        range: `${formatDate(params.from)} — ${formatDate(params.to)}`,
      })}
      extra={
        <Legend
          items={[
            { color: c.accent, label: t('reports.donePeriod') },
            { color: c.faded, label: t('reports.currentPeriod') },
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
        aria-label={t('dashboard.revenueTitle')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 0, bottom: 0, left: -8 }}
            barCategoryGap="24%"
          >
            <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 4" />
            <XAxis
              dataKey="name"
              tick={{ fill: c.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: c.grid }}
              interval="preserveStartEnd"
              minTickGap={4}
            />
            <YAxis
              tick={{ fill: c.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={mln}
              width={52}
            />
            <Tooltip
              cursor={{ fill: c.grid, opacity: 0.45 }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !row) return null;
                const running = row.running;
                return (
                  <TooltipBox
                    title={row.title}
                    rows={[
                      {
                        color: running ? c.faded : c.accent,
                        label: running ? t('reports.currentPeriod') : t('reports.donePeriod'),
                        value: formatMillions(row.total),
                      },
                    ]}
                  />
                );
              }}
            />
            <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={36} animationDuration={700}>
              {data.map((m) => (
                <Cell key={m.key} fill={m.running ? c.faded : c.accent} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
