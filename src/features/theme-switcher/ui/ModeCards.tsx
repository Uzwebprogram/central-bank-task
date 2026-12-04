import { useTranslation } from 'react-i18next';
import { useThemeStore, type ThemeMode } from '@/entities/theme';
import styles from './theme.module.css';

const PREVIEW: Record<ThemeMode, [string, string, string]> = {
  light: ['var(--p)', '#F3F6FB', '#CBD5E1'],
  dark: ['var(--pd)', '#0B1220', '#22304D'],
  system: ['var(--p)', 'linear-gradient(90deg, #F3F6FB 50%, #0B1220 50%)', '#94A3B8'],
};

export function ModeCards() {
  const { t } = useTranslation();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  return (
    <div className={styles.modes} role="radiogroup" aria-label={t('settings.mode')}>
      {(Object.keys(PREVIEW) as ThemeMode[]).map((value) => {
        const [side, main, line] = PREVIEW[value];
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={mode === value}
            className={`${styles.modeCard} ${mode === value ? styles.modeCardActive : ''}`}
            onClick={() => setMode(value)}
          >
            <span className={styles.preview} aria-hidden>
              <span className={styles.previewSide} style={{ background: side }} />
              <span className={styles.previewMain} style={{ background: main }}>
                <span className={styles.previewLine} style={{ width: '70%', background: line }} />
                <span className={styles.previewLine} style={{ width: '45%', background: line }} />
              </span>
            </span>
            <span className={styles.modeName}>{t(`settings.modes.${value}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
