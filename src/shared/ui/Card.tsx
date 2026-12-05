import type { HTMLAttributes } from 'react';
import styles from './card.module.css';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  flush?: boolean;
  fill?: boolean;
}

export function Card({ flush, fill, className, ...rest }: CardProps) {
  return (
    <div
      className={[styles.card, flush && styles.flush, fill && styles.fill, className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  );
}
