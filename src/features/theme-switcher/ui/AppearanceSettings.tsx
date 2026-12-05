import { Segmented, Switch } from 'antd';
import { useTranslation } from 'react-i18next';
import { useThemeStore, type RadiusSize, type SidebarTone } from '@/entities/theme';
import { ModeCards } from './ModeCards';
import { NavPositionCards } from './NavPositionCards';
import { PrimaryColorPicker } from './PrimaryColorPicker';
import styles from './theme.module.css';

export function AppearanceSettings() {
  const { t } = useTranslation();
  const { compact, radius, sidebarTone, toggleCompact, setRadius, setSidebarTone } =
    useThemeStore();

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className={styles.rowTitle}>{t('settings.mode')}</span>
        <ModeCards />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className={styles.rowTitle}>{t('settings.primary')}</span>
        <PrimaryColorPicker large />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className={styles.rowTitle}>{t('settings.navPosition')}</span>
        <NavPositionCards />
      </div>
      <div className={styles.row}>
        <div>
          <div className={styles.rowTitle}>{t('settings.sidebarTone')}</div>
          <div className={styles.rowHint}>{t('settings.sidebarToneHint')}</div>
        </div>
        <Segmented<SidebarTone>
          value={sidebarTone}
          onChange={setSidebarTone}
          options={(['plain', 'brand'] as const).map((value) => ({
            value,
            label: t(`settings.sidebarTones.${value}`),
          }))}
        />
      </div>
      <div className={styles.row}>
        <div>
          <div className={styles.rowTitle}>{t('settings.compact')}</div>
          <div className={styles.rowHint}>{t('settings.compactHint')}</div>
        </div>
        <Switch checked={compact} onChange={toggleCompact} aria-label={t('settings.compact')} />
      </div>
      <div className={styles.row}>
        <div>
          <div className={styles.rowTitle}>{t('settings.radius')}</div>
          <div className={styles.rowHint}>{t('settings.radiusHint')}</div>
        </div>
        <Segmented<RadiusSize>
          value={radius}
          onChange={setRadius}
          options={(['s', 'm', 'l'] as const).map((value) => ({
            value,
            label: t(`settings.radiusSizes.${value}`),
          }))}
        />
      </div>
    </>
  );
}
