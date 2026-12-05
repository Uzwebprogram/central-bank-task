import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useChartColors } from '@/entities/theme';
import { useUserStats } from '@/entities/user';
import { ROLE_CODES } from '@/shared/contracts';
import { formatNumber, percent } from '@/shared/lib';
import { TooltipBox } from '@/shared/ui';
import { ChartCard } from './ChartCard';
import styles from './dashboard-charts.module.css';

/** Pie: how many users hold each role (a user with two roles counts in both). */
export function UsersByRoleCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const c = useChartColors();
  const query = useUserStats();
  const colors = { ADMIN: c.danger, PAYMENT: c.ok, REPORTS: c.violet };
  const slices = ROLE_CODES.map((code) => ({
    code,
    name: t(`roles.${code}.name`),
    count: query.data?.byRole[code] ?? 0,
  }));
  const assigned = slices.reduce((sum, s) => sum + s.count, 0);

  return (
    <ChartCard
      className={className}
      title={t('dashboard.usersByRole')}
      hint={t('dashboard.usersByRoleHint', { count: query.data?.total ?? 0 })}
      loading={query.isLoading}
      error={query.isError}
      height={300}
    >
      <div
        className={styles.plot}
        style={{ height: 180 }}
        role="img"
        aria-label={t('dashboard.usersByRole')}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="count"
              nameKey="name"
              outerRadius="96%"
              stroke={c.surface}
              strokeWidth={3}
              startAngle={90}
              endAngle={-270}
              animationDuration={800}
            >
              {slices.map((s) => (
                <Cell key={s.code} fill={colors[s.code]} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as (typeof slices)[number] | undefined;
                if (!active || !row) return null;
                return (
                  <TooltipBox
                    title={row.code}
                    rows={[
                      { color: colors[row.code], label: row.name, value: formatNumber(row.count) },
                    ]}
                  />
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className={styles.breakdown}>
        {slices.map((s) => (
          <li key={s.code}>
            <i style={{ background: colors[s.code] }} />
            <span>{s.name}</span>
            <b className="num">{formatNumber(s.count)}</b>
            <small className="num">{percent(s.count, assigned)}</small>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
