import { forwardRef, type ButtonHTMLAttributes } from 'react';
import styles from './icon-button.module.css';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** onBrand: translucent white, for coloured backgrounds like the login panel */
  tone?: 'default' | 'onBrand';
}

/** Round 40px button for the header icons. Forwards its ref so AntD popovers can anchor to it. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { tone = 'default', className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={[styles.button, tone === 'onBrand' && styles.onBrand, className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  );
});
