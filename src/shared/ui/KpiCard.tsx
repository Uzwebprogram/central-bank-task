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
  compact?: boolean;
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
  loading,
  compact,
}: KpiCardProps) {
  if (compact) {
    return (
      <Card className={`${styles.kpi} ${styles.compact}`}>
        {Icon && (
          <span className={`${styles.icon} ${styles[tone]}`} aria-hidden>
            <Icon size={17} />
          </span>
        )}
        <div className={styles.body}>
          <span className={styles.label}>{label}</span>
          {loading ? (
            <Skeleton.Input active size="small" style={{ width: 90 }} />
          ) : (
            <span className={styles.line}>
              <span className={styles.value}>{value}</span>
              {hint && <span className={styles.hint}>{hint}</span>}
            </span>
          )}
        </div>
      </Card>
    );
  }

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
