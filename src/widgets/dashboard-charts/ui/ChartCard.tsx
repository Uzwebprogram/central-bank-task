import { Skeleton } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/shared/ui';
import styles from './dashboard-charts.module.css';

interface ChartCardProps {
  title: string;
  hint?: ReactNode;
  /** legend or a link, shown on the right of the title */
  extra?: ReactNode;
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
  height?: number;
  className?: string;
  children: ReactNode;
}

/** Frame shared by every dashboard card: title row, then a skeleton, an error or the chart. */
export function ChartCard({
  title,
  hint,
  extra,
  loading,
  error,
  empty,
  height = 260,
  className,
  children,
}: ChartCardProps) {
  const { t } = useTranslation();

  let body = children;
  if (loading) {
    body = (
      <Skeleton.Node active style={{ width: '100%', height }}>
        <span />
      </Skeleton.Node>
    );
  } else if (error || empty) {
    body = (
      <div className={styles.placeholder} style={{ height }}>
        {error ? t('dashboard.loadError') : t('dashboard.noData')}
      </div>
    );
  }

  return (
    <Card className={`${styles.card} ${className ?? ''}`}>
      <div className={styles.head}>
        <div>
          <div className={styles.title}>{title}</div>
          {hint && <div className={styles.hint}>{hint}</div>}
        </div>
        {extra}
      </div>
      {body}
    </Card>
  );
}

export function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className={styles.legend}>
      {items.map((item) => (
        <span key={item.label}>
          <i style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
