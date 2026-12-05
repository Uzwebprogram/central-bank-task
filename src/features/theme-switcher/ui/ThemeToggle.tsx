import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useResolvedDark, useThemeStore } from '@/entities/theme';
import { IconButton } from '@/shared/ui';

/** One-click light / dark switch, used where the full theme panel would be too much (login). */
export function ThemeToggle({ tone = 'default' }: { tone?: 'default' | 'onBrand' }) {
  const { t } = useTranslation();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const dark = useResolvedDark(mode);
  const label = dark ? t('settings.toLight') : t('settings.toDark');

  return (
    <IconButton
      tone={tone}
      aria-label={label}
      title={label}
      onClick={() => setMode(dark ? 'light' : 'dark')}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </IconButton>
  );
}
