import { Skeleton } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReportSummary } from '@/entities/report';
import { formatMillions, formatNumber, percent } from '@/shared/lib';
import { Card } from '@/shared/ui';
import { TooltipBox } from './ChartTooltip';
import styles from './report-charts.module.css';
import { useChartColors } from './use-chart-colors';

interface Props {
  summary?: ReportSummary;
  loading?: boolean;
  /** month (1-12) still in progress, drawn faded */
  currentMonth?: number;
}

const mln = (value: number) => formatNumber(Math.round(value / 1_000_000));

function ChartSkeleton({ height }: { height: number }) {
  return (
    <Skeleton.Node active style={{ width: '100%', height }}>
      <span />
    </Skeleton.Node>
  );
}

export function ReportCharts({ summary, loading, currentMonth }: Props) {
  const { t } = useTranslation();
  const c = useChartColors();
  const [activeQuarter, setActiveQuarter] = useState<number | null>(null);
  const monthNames = t('reports.months', { returnObjects: true }) as string[];

  const months = monthNames.map((name, i) => ({
    name,
    month: i + 1,
    total: summary?.months.find((m) => m.month === i + 1)?.total ?? 0,
  }));
  const withData = months.filter((m) => m.total > 0);

  const cumulative = withData.map((m, i) => ({
    name: m.name,
    total: withData.slice(0, i + 1).reduce((sum, x) => sum + x.total, 0),
  }));

  const quarters = [0, 1, 2, 3]
    .map((q) => ({
      key: q,
      name: t('reports.quarter', { n: q + 1 }),
      total: months.slice(q * 3, q * 3 + 3).reduce((sum, m) => sum + m.total, 0),
    }))
    .filter((q) => q.total > 0);
  const yearTotal = quarters.reduce((sum, q) => sum + q.total, 0);
  const best = withData.reduce<(typeof withData)[number] | undefined>(
    (top, m) => (!top || m.total > top.total ? m : top),
    undefined,
  );
  const average = withData.length ? yearTotal / withData.length : 0;
  const yoy = summary?.yearOverYear;
  const centre = activeQuarter == null ? null : quarters.find((q) => q.key === activeQuarter);

  const axisTick = { fill: c.axis, fontSize: 12 };

  return (
    <div className={styles.grid}>
      {/* monthly revenue */}
      <Card className={`${styles.card} ${styles.wide}`}>
        <div className={styles.head}>
          <div>
            <div className={styles.title}>{t('reports.chartTitle')}</div>
            {summary && (
              <div className={styles.sub}>
                {t('reports.ytd', { amount: formatMillions(summary.yearToDate) })}
                {yoy != null &&
                  ` · ${t('reports.yoy', { value: `${yoy > 0 ? '+' : ''}${yoy.toFixed(1)}%` })}`}
              </div>
            )}
          </div>
          <div className={styles.legend}>
            <span>
              <i style={{ background: c.accent }} />
              {t('reports.completed')}
            </span>
            {currentMonth && (
              <span>
                <i style={{ background: c.faded }} />
                {t('reports.current')}
              </span>
            )}
          </div>
        </div>
        {loading ? (
          <ChartSkeleton height={280} />
        ) : (
          <div
            className={styles.plot}
            style={{ height: 280 }}
            role="img"
            aria-label={t('reports.chartTitle')}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={months}
                margin={{ top: 8, right: 4, bottom: 0, left: -12 }}
                barCategoryGap="22%"
              >
                <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 4" />
                <XAxis
                  dataKey="name"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={{ stroke: c.grid }}
                  interval="preserveStartEnd"
                  minTickGap={6}
                />
                <YAxis
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={mln}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: c.grid, opacity: 0.45 }}
                  content={({ active, payload }) => {
                    const row = payload?.[0]?.payload as (typeof months)[number] | undefined;
                    if (!active || !row) return null;
                    const current = row.month === currentMonth;
                    return (
                      <TooltipBox
                        title={row.name}
                        rows={[
                          {
                            color: current ? c.faded : c.accent,
                            label: current ? t('reports.current') : t('reports.completed'),
                            value: formatMillions(row.total),
                          },
                        ]}
                      />
                    );
                  }}
                />
                <Bar
                  dataKey="total"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                  isAnimationActive
                  animationDuration={700}
                >
                  {months.map((m) => (
                    <Cell key={m.month} fill={m.month === currentMonth ? c.faded : c.accent} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* share by quarter */}
      <Card className={styles.card}>
        <div className={styles.head}>
          <div>
            <div className={styles.title}>{t('reports.quarterTitle')}</div>
            <div className={styles.sub}>{t('reports.quarterHint')}</div>
          </div>
        </div>
        {loading ? (
          <ChartSkeleton height={280} />
        ) : (
          <>
            <div className={styles.donut} role="img" aria-label={t('reports.quarterTitle')}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={quarters}
                    dataKey="total"
                    nameKey="name"
                    innerRadius="64%"
                    outerRadius="92%"
                    paddingAngle={2}
                    cornerRadius={6}
                    stroke={c.surface}
                    strokeWidth={2}
                    startAngle={90}
                    endAngle={-270}
                    onMouseEnter={(_, index) => setActiveQuarter(quarters[index]?.key ?? null)}
                    onMouseLeave={() => setActiveQuarter(null)}
                    animationDuration={800}
                  >
                    {quarters.map((q) => (
                      <Cell
                        key={q.key}
                        fill={c.steps[q.key]}
                        opacity={activeQuarter == null || activeQuarter === q.key ? 1 : 0.45}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className={styles.donutCentre}>
                <span>{centre ? centre.name : t('reports.yearTotal')}</span>
                <b className="num">{formatMillions(centre ? centre.total : yearTotal)}</b>
                {centre && <small>{percent(centre.total, yearTotal)}</small>}
              </div>
            </div>
            <ul className={styles.quarterList}>
              {quarters.map((q) => (
                <li
                  key={q.key}
                  onMouseEnter={() => setActiveQuarter(q.key)}
                  onMouseLeave={() => setActiveQuarter(null)}
                  className={activeQuarter === q.key ? styles.quarterActive : undefined}
                >
                  <i style={{ background: c.steps[q.key] }} />
                  <span>{q.name}</span>
                  <b className="num">{percent(q.total, yearTotal)}</b>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {/* running total */}
      <Card className={`${styles.card} ${styles.full}`}>
        <div className={styles.head}>
          <div>
            <div className={styles.title}>{t('reports.cumulativeTitle')}</div>
            <div className={styles.sub}>{t('reports.cumulativeHint')}</div>
          </div>
          {best && (
            <div className={styles.stats}>
              <div>
                <span>{t('reports.bestMonth')}</span>
                <b className="num">
                  {best.name} · {formatMillions(best.total)}
                </b>
              </div>
              <div>
                <span>{t('reports.monthlyAverage')}</span>
                <b className="num">{formatMillions(average)}</b>
              </div>
            </div>
          )}
        </div>
        {loading ? (
          <ChartSkeleton height={220} />
        ) : (
          <div
            className={styles.plot}
            style={{ height: 220 }}
            role="img"
            aria-label={t('reports.cumulativeTitle')}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cumulative} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                <defs>
                  <linearGradient id="urm-cumulative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c.accent} stopOpacity={c.dark ? 0.35 : 0.25} />
                    <stop offset="100%" stopColor={c.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray="3 4" />
                <XAxis
                  dataKey="name"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={{ stroke: c.grid }}
                />
                <YAxis
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={mln}
                  width={64}
                />
                <Tooltip
                  cursor={{ stroke: c.axis, strokeDasharray: '4 4' }}
                  content={({ active, payload }) => {
                    const row = payload?.[0]?.payload as (typeof cumulative)[number] | undefined;
                    if (!active || !row) return null;
                    return (
                      <TooltipBox
                        title={row.name}
                        rows={[
                          {
                            color: c.accent,
                            label: t('reports.ytdShort'),
                            value: formatMillions(row.total),
                          },
                        ]}
                      />
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke={c.accent}
                  strokeWidth={2.5}
                  fill="url(#urm-cumulative)"
                  dot={{ r: 3.5, fill: c.surface, stroke: c.accent, strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: c.accent, stroke: c.surface, strokeWidth: 2 }}
                  animationDuration={900}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
