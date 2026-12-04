import { Button, Switch } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useThemeStore } from '@/entities/theme';
import { paths } from '@/shared/config';
import { ModeSegmented } from './ModeSegmented';
import { PrimaryColorPicker } from './PrimaryColorPicker';
import styles from './theme.module.css';

export function ThemeQuickPanel({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const compact = useThemeStore((s) => s.compact);
  const toggleCompact = useThemeStore((s) => s.toggleCompact);

  return (
    <div className={styles.panel}>
      <span className={styles.panelTitle}>{t('settings.quickTitle')}</span>
      <span className={styles.label}>{t('settings.primary')}</span>
      <PrimaryColorPicker />
      <span className={styles.label}>{t('settings.mode')}</span>
      <ModeSegmented />
      <div className={styles.row}>
        <span className={styles.rowTitle}>{t('settings.compact')}</span>
        <Switch checked={compact} onChange={toggleCompact} aria-label={t('settings.compact')} />
      </div>
      <Button
        onClick={() => {
          onNavigate?.();
          navigate(paths.settings);
        }}
      >
        {t('settings.allSettings')}
      </Button>
    </div>
  );
}
