import { App as AntApp, ConfigProvider, theme } from 'antd';
import enUS from 'antd/locale/en_US';
import ruRU from 'antd/locale/ru_RU';
import uzUZ from 'antd/locale/uz_UZ';
import { useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RADIUS_PX, useResolvedDark, useThemeStore } from '@/entities/theme';
import { mix } from '@/shared/lib';

const ANTD_LOCALES = { uz: uzUZ, ru: ruRU, en: enUS } as const;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const { mode, primary, compact, radius } = useThemeStore();
  const isDark = useResolvedDark(mode);
  const radiusPx = RADIUS_PX[radius];

  // CSS variables drive the custom layout; AntD tokens drive the components.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = isDark ? 'dark' : 'light';
    root.style.setProperty('--p', primary);
    root.style.setProperty('--pd', mix(primary, '#000000', 0.45));
    root.style.setProperty('--p50', isDark ? mix(primary, '#121B2F', 0.8) : mix(primary, '#FFFFFF', 0.92));
    root.style.setProperty('--r', `${radiusPx}px`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', primary);
  }, [isDark, primary, radiusPx]);

  const config = useMemo(
    () => ({
      algorithm: [isDark ? theme.darkAlgorithm : theme.defaultAlgorithm, ...(compact ? [theme.compactAlgorithm] : [])],
      token: {
        colorPrimary: primary,
        colorLink: primary,
        borderRadius: radiusPx,
        fontFamily: "'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif",
        colorBgContainer: isDark ? '#121B2F' : '#FFFFFF',
        colorBgElevated: isDark ? '#16213A' : '#FFFFFF',
        colorBorder: isDark ? '#22304D' : '#E2E8F0',
        colorBorderSecondary: isDark ? '#22304D' : '#E2E8F0',
      },
      components: {
        Table: {
          headerBg: isDark ? '#18233B' : '#F5F8FE',
          headerColor: isDark ? '#8B97AF' : '#64748B',
          rowHoverBg: isDark ? '#18233B' : '#F5F8FE',
          cellPaddingBlock: compact ? 6 : 12,
          cellPaddingInline: 18,
        },
        Segmented: { itemSelectedColor: primary },
      },
    }),
    [compact, isDark, primary, radiusPx],
  );

  const lng = (i18n.resolvedLanguage ?? 'uz') as keyof typeof ANTD_LOCALES;

  return (
    <ConfigProvider theme={config} locale={ANTD_LOCALES[lng] ?? uzUZ}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
