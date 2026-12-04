import { useTranslation } from 'react-i18next';
import { useThemeStore, type NavPosition } from '@/entities/theme';
import styles from './theme.module.css';

const POSITIONS: NavPosition[] = ['left', 'right', 'top', 'bottom'];

/** Mini previews of the four layouts: the coloured strip is the navigation. */
export function NavPositionCards() {
  const { t } = useTranslation();
  const position = useThemeStore((s) => s.navPosition);
  const setPosition = useThemeStore((s) => s.setNavPosition);

  return (
    <div className={styles.navPositions} role="radiogroup" aria-label={t('settings.navPosition')}>
      {POSITIONS.map((value) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={position === value}
          className={`${styles.modeCard} ${position === value ? styles.modeCardActive : ''}`}
          onClick={() => setPosition(value)}
        >
          <span className={`${styles.navPreview} ${styles[`navPreview_${value}`]}`} aria-hidden>
            <span className={styles.navPreviewBar}>
              <i />
              <i />
              <i />
            </span>
            <span className={styles.navPreviewMain}>
              <span className={styles.previewLine} style={{ width: '70%' }} />
              <span className={styles.previewLine} style={{ width: '45%' }} />
            </span>
          </span>
          <span className={styles.modeName}>{t(`settings.navPositions.${value}`)}</span>
        </button>
      ))}
    </div>
  );
}
