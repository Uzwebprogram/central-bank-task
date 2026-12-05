import { mix, readableAccent } from '@/shared/lib';
import { useThemeStore } from './store';
import { useResolvedDark } from './use-resolved-dark';

const SURFACE = { light: '#FFFFFF', dark: '#121B2F' };

/** Chart inks resolved from the current theme (SVG fills can't read CSS variables reliably). */
export function useChartColors() {
  const primary = useThemeStore((s) => s.primary);
  const mode = useThemeStore((s) => s.mode);
  const dark = useResolvedDark(mode);
  const surface = dark ? SURFACE.dark : SURFACE.light;
  const accent = dark ? readableAccent(primary, surface, 5.5) : primary;
  return {
    dark,
    surface,
    accent,
    /** the month still in progress */
    faded: mix(accent, surface, 0.6),
    grid: dark ? '#22304D' : '#E2E8F0',
    axis: dark ? '#8B97AF' : '#64748B',
    text: dark ? '#E6ECF7' : '#0F172A',
    /** one hue, low -> high emphasis, for the ordered quarters */
    steps: [0.62, 0.42, 0.2, 0].map((amount) => mix(accent, surface, amount)),
    /** status colours: success, waiting, failed */
    ok: dark ? '#4ADE80' : '#16A34A',
    warn: dark ? '#FBBF24' : '#D97706',
    danger: dark ? '#F87171' : '#DC2626',
    violet: dark ? '#A78BFA' : '#7C3AED',
    /** a second series that must never clash with the primary colour */
    neutral: dark ? '#94A3B8' : '#475569',
  };
}
