import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './page-header.module.css';

interface PageHeaderProps {
  title: ReactNode;
  actions?: ReactNode;
  back?: { label: string; onClick: () => void };
}

export function PageHeader({ title, actions, back }: PageHeaderProps) {
  const heading = <h1 className={styles.srOnly}>{title}</h1>;
  if (!actions && !back) return heading;

  return (
    <div className={styles.header}>
      {heading}
      {back && (
        <button type="button" className={styles.back} onClick={back.onClick}>
          <ChevronLeft size={14} aria-hidden />
          {back.label}
        </button>
      )}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
