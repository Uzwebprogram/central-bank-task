import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './state-block.module.css';

interface StateBlockProps {
  icon: LucideIcon;
  title: ReactNode;
  text?: ReactNode;
  action?: ReactNode;
  tone?: 'primary' | 'muted' | 'danger';
}

/** Empty, "nothing found" and error states inside cards. */
export function StateBlock({ icon: Icon, title, text, action, tone = 'primary' }: StateBlockProps) {
  return (
    <div className={styles.block} role={tone === 'danger' ? 'alert' : undefined}>
      <span className={`${styles.icon} ${styles[tone]}`} aria-hidden>
        <Icon size={28} />
      </span>
      <span className={styles.title}>{title}</span>
      {text && <span className={styles.text}>{text}</span>}
      {action}
    </div>
  );
}
