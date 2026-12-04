import { Spin } from 'antd';
import { createPortal } from 'react-dom';
import styles from './busy-overlay.module.css';

/** Covers the screen while an action that changes the whole app (like signing out) is running. */
export function BusyOverlay({ text }: { text: string }) {
  // portal: a sticky parent would otherwise trap it under popups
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
