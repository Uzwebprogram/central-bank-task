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
import { useReportSummary } from '@/entities/report';
import { useChartColors } from '@/entities/theme';
import { formatMillions, formatNumber } from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard, Legend } from './ChartCard';
import styles from './dashboard-charts.module.css';

const mln = (value: number) => formatNumber(Math.round(value / 1_000_000));

/** Bar chart: revenue for each month of the current year, the running month drawn lighter. */
export function RevenueCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const now = new Date();
  const year = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const query = useReportSummary(year);
  const monthNames = t('reports.months', { returnObjects: true }) as string[];
  const data = monthNames.map((name, i) => ({
    name,
    month: i + 1,
    total: query.data?.months.find((m) => m.month === i + 1)?.total ?? 0,
  }));

  return (
    <ChartCard
      className={className}
      title={t('dashboard.revenue')}
      hint={t('dashboard.revenueHint', { year })}
      extra={
        <Legend
          items={[
            { color: c.accent, label: t('reports.completed') },
            { color: c.faded, label: t('reports.current') },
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
        aria-label={t('dashboard.revenue')}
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
                const running = row.month === currentMonth;
                return (
                  <TooltipBox
                    title={`${row.name} ${year}`}
                    rows={[
                      {
                        color: running ? c.faded : c.accent,
                        label: running ? t('reports.current') : t('reports.completed'),
                        value: formatMillions(row.total),
                      },
                    ]}
                  />
                );
              }}
            />
            <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={36} animationDuration={700}>
              {data.map((m) => (
                <Cell key={m.month} fill={m.month === currentMonth ? c.faded : c.accent} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
