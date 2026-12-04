import { Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { useThemeStore, type ThemeMode } from '@/entities/theme';

export function ModeSegmented() {
  const { t } = useTranslation();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  return (
    <Segmented<ThemeMode>
      block
      value={mode}
      onChange={setMode}
      options={(['light', 'dark', 'system'] as const).map((value) => ({
        value,
        label: t(`settings.modesShort.${value}`),
      }))}
    />
  );
}
