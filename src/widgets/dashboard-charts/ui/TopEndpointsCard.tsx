import { useTranslation } from 'react-i18next';
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApiLogStats } from '@/entities/api-log';
import { useChartColors } from '@/entities/theme';
import { formatNumber } from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard } from './ChartCard';
import styles from './dashboard-charts.module.css';

/** Horizontal bars: the endpoints called most often in the last day. */
export function TopEndpointsCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = useApiLogStats();
  const data = (query.data?.topPaths ?? []).map((p) => ({
    ...p,
    // "/api/v1/users/:id" -> "/users/:id": the prefix is the same everywhere
    label: `${p.method} ${p.path.replace(/^\/api\/v1/, '')}`,
  }));
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <ChartCard
      className={className}
      title={t('dashboard.topEndpoints')}
      hint={t('dashboard.topEndpointsHint')}
      loading={query.isLoading}
      error={query.isError}
      empty={query.isSuccess && data.length === 0}
    >
      <div
        className={styles.plot}
        style={{ height: 260 }}
        role="img"
        aria-label={t('dashboard.topEndpoints')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 36, bottom: 0, left: 0 }}
            barCategoryGap="28%"
          >
            <XAxis type="number" hide domain={[0, max]} />
            <YAxis
              type="category"
              dataKey="label"
              width={176}
              tickLine={false}
              axisLine={false}
              tick={{ fill: c.text, fontSize: 11 }}
              tickFormatter={(v: string) => (v.length > 26 ? `${v.slice(0, 25)}…` : v)}
            />
            <Tooltip
              cursor={{ fill: c.grid, opacity: 0.45 }}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !row) return null;
                return (
                  <TooltipBox
                    title={`${row.method} ${row.path}`}
                    rows={[
                      {
                        color: c.accent,
                        label: t('dashboard.requests'),
                        value: formatNumber(row.count),
                      },
                    ]}
                  />
                );
              }}
            />
            <Bar
              dataKey="count"
              fill={c.accent}
              radius={[0, 6, 6, 0]}
              maxBarSize={22}
              animationDuration={700}
            >
              <LabelList dataKey="count" position="right" fill={c.axis} fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
