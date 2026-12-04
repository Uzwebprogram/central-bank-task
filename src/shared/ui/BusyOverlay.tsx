import { Spin } from 'antd';
import { createPortal } from 'react-dom';
import styles from './busy-overlay.module.css';

export function BusyOverlay({ text }: { text: string }) {
  return createPortal(
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.box}>
        <Spin size="large" />
        <span>{text}</span>
      </div>
    </div>,
    document.body,
  );
}
