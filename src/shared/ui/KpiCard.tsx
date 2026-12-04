import { Skeleton } from 'antd';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from './Card';
import styles from './kpi-card.module.css';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  tone?: 'primary' | 'ok' | 'wt' | 'no' | 'violet';
  loading?: boolean;
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
  loading,
}: KpiCardProps) {
  return (
    <Card className={styles.kpi}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {Icon && (
          <span className={`${styles.icon} ${styles[tone]}`} aria-hidden>
            <Icon size={17} />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton.Input active size="large" style={{ width: 140 }} />
      ) : (
        <span className={styles.value}>{value}</span>
      )}
      {hint && <span className={styles.hint}>{hint}</span>}
    </Card>
  );
}
