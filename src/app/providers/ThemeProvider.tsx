import { App as AntApp, ConfigProvider, theme } from 'antd';
import enUS from 'antd/locale/en_US';
import ruRU from 'antd/locale/ru_RU';
import uzUZ from 'antd/locale/uz_UZ';
import { useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RADIUS_PX, useResolvedDark, useThemeStore } from '@/entities/theme';
import { mix, readableAccent } from '@/shared/lib';

const ANTD_LOCALES = { uz: uzUZ, ru: ruRU, en: enUS } as const;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const { mode, primary, compact, radius, sidebarTone } = useThemeStore();
  const isDark = useResolvedDark(mode);
  const radiusPx = RADIUS_PX[radius];
  // primary as text: dark blues disappear on the dark surfaces, so they get lifted
  const accent = isDark ? readableAccent(primary, '#121B2F', 5.5) : primary;

  // CSS variables drive the custom layout; AntD tokens drive the components.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = isDark ? 'dark' : 'light';
    root.dataset.sidebar = sidebarTone;
    root.style.setProperty('--p', primary);
    root.style.setProperty('--pd', mix(primary, '#000000', 0.45));
    root.style.setProperty(
      '--p50',
      isDark ? mix(primary, '#121B2F', 0.8) : mix(primary, '#FFFFFF', 0.92),
    );
    root.style.setProperty('--pt', accent);
    // a calmer sidebar in dark mode so it doesn't glare next to the dark page
    root.style.setProperty('--side-from', isDark ? mix(primary, '#0B1220', 0.35) : primary);
    root.style.setProperty(
      '--side-to',
      isDark ? mix(primary, '#0B1220', 0.75) : mix(primary, '#000000', 0.45),
    );
    root.style.setProperty('--r', `${radiusPx}px`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', primary);
  }, [accent, isDark, primary, radiusPx, sidebarTone]);

  const config = useMemo(
    () => ({
      algorithm: [
        isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        ...(compact ? [theme.compactAlgorithm] : []),
      ],
      token: {
        colorPrimary: primary,
        colorLink: accent,
        colorLinkHover: accent,
        colorPrimaryText: accent,
        colorPrimaryTextHover: accent,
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
        Segmented: isDark
          ? {
              trackBg: '#18233B',
              itemColor: '#A8B3C9',
              itemHoverColor: '#E6ECF7',
              itemSelectedBg: primary,
              itemSelectedColor: '#FFFFFF',
            }
          : { itemSelectedColor: primary },
        Pagination: { itemActiveColor: accent, itemActiveColorHover: accent },
        Tabs: {
          itemSelectedColor: accent,
          itemActiveColor: accent,
          itemHoverColor: accent,
          inkBarColor: accent,
        },
      },
    }),
    [accent, compact, isDark, primary, radiusPx],
  );

  const lng = (i18n.resolvedLanguage ?? 'uz') as keyof typeof ANTD_LOCALES;

  return (
    <ConfigProvider theme={config} locale={ANTD_LOCALES[lng] ?? uzUZ}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
