import { ColorPicker } from 'antd';
import { useTranslation } from 'react-i18next';
import { THEME_PRESETS, useThemeStore } from '@/entities/theme';
import { hasEnoughContrast } from '@/shared/lib';
import { Pill } from '@/shared/ui';
import styles from './theme.module.css';

export function PrimaryColorPicker({ large = false }: { large?: boolean }) {
  const { t } = useTranslation();
  const primary = useThemeStore((s) => s.primary);
  const setPrimary = useThemeStore((s) => s.setPrimary);
  const isPreset = THEME_PRESETS.some((p) => p.color === primary);

  return (
    <>
      <div
        className={`${styles.dots} ${large ? styles.large : ''}`}
        role="radiogroup"
        aria-label={t('settings.primary')}
      >
        {THEME_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            role="radio"
            aria-checked={primary === preset.color}
            aria-label={preset.label}
            title={preset.label}
            className={`${styles.dot} ${primary === preset.color ? styles.dotActive : ''}`}
            style={{ background: preset.color }}
            onClick={() => setPrimary(preset.color)}
          />
        ))}
        <ColorPicker
          value={primary}
          disabledAlpha
          size={large ? 'large' : 'middle'}
          onChangeComplete={(color) => setPrimary(color.toHexString())}
          showText={large ? () => t('settings.custom') : undefined}
          className={!isPreset ? styles.dotActive : undefined}
          aria-label={t('settings.custom')}
        />
      </div>
      {!hasEnoughContrast(primary) && (
        <Pill tone="wt" className="contrast-warning">
          {t('settings.lowContrast')}
        </Pill>
      )}
    </>
  );
}
