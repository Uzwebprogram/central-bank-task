import type { ReactNode } from 'react';
import styles from './pill.module.css';

export type PillTone = 'ok' | 'no' | 'wt' | 'inf';

export function Pill({
  tone,
  children,
  className,
}: {
  tone: PillTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={[styles.pill, styles[tone], className].filter(Boolean).join(' ')}>
      {children}
    </span>
  );
}
