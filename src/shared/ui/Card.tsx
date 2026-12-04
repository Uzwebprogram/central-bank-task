import type { HTMLAttributes } from 'react';
import styles from './card.module.css';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  flush?: boolean;
}

export function Card({ flush, className, ...rest }: CardProps) {
  return (
    <div
      className={[styles.card, flush && styles.flush, className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
