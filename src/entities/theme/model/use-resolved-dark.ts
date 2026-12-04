import { useMediaQuery } from '@/shared/lib';
import type { ThemeMode } from './store';

export function useResolvedDark(mode: ThemeMode): boolean {
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  return mode === 'dark' || (mode === 'system' && systemDark);
}
