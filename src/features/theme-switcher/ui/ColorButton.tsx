import { Popover } from 'antd';
import { Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/shared/ui';
import { PrimaryColorPicker } from './PrimaryColorPicker';
import styles from './theme.module.css';

/** Round button that opens the colour presets; used on the login screen. */
export function ColorButton({ tone = 'default' }: { tone?: 'default' | 'onBrand' }) {
  const { t } = useTranslation();
  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      content={
        <div className={styles.panel} style={{ width: 'auto', maxWidth: 260 }}>
          <span className={styles.label}>{t('settings.primary')}</span>
          <PrimaryColorPicker />
        </div>
      }
    >
      <IconButton tone={tone} aria-label={t('settings.primary')} title={t('settings.primary')}>
        <Palette size={18} />
      </IconButton>
    </Popover>
  );
}
