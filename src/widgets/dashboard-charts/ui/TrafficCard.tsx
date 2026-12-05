import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApiLogStats } from '@/entities/api-log';
import { useChartColors } from '@/entities/theme';
import { formatNumber } from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard, Legend } from './ChartCard';
import styles from './dashboard-charts.module.css';

/** Line chart: API requests and failed requests (4xx/5xx) per hour over the last day. */
export function TrafficCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = useApiLogStats();
  const data = (query.data?.hourly ?? []).map((h) => ({
    ...h,
    label: dayjs(h.hour).format('HH:00'),
  }));
  const total = data.reduce((sum, h) => sum + h.total, 0);

  return (
    <ChartCard
      className={className}
      title={t('dashboard.traffic')}
      hint={t('dashboard.trafficHint', { count: total })}
      extra={
        <Legend
          items={[
            { color: c.accent, label: t('dashboard.requests') },
            { color: c.danger, label: t('dashboard.errors') },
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
        aria-label={t('dashboard.traffic')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 4" />
            <XAxis
              dataKey="label"
              tick={{ fill: c.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: c.grid }}
              minTickGap={18}
            />
            <YAxis
              tick={{ fill: c.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={48}
            />
            <Tooltip
              cursor={{ stroke: c.axis, strokeDasharray: '4 4' }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !row) return null;
                return (
                  <TooltipBox
                    title={`${row.label} – ${dayjs(row.hour).add(1, 'hour').format('HH:00')}`}
                    rows={[
                      {
                        color: c.accent,
                        label: t('dashboard.requests'),
                        value: formatNumber(row.total),
                      },
                      {
                        color: c.danger,
                        label: t('dashboard.errors'),
                        value: formatNumber(row.errors),
                      },
                      { color: c.axis, label: t('dashboard.avgTime'), value: `${row.avgMs} ms` },
                    ]}
                  />
                );
              }}
            />
            <Line
              dataKey="total"
              type="monotone"
              stroke={c.accent}
              strokeWidth={2.5}
              dot={false}
              animationDuration={700}
            />
            <Line
              dataKey="errors"
              type="monotone"
              stroke={c.danger}
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              animationDuration={700}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
